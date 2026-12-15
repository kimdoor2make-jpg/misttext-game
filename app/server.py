"""CoupleToon Studio 로컬 서버. 127.0.0.1 에서만 열리며 외부로 아무것도 보내지 않는다."""
import io
import json
import os
import shutil
import sys
import threading
import webbrowser
from pathlib import Path
import numpy as np
from flask import Flask, jsonify, request, send_file, send_from_directory, abort, Response
from PIL import Image

from .core import paths as P, master as M, segment as S, analyze as A, library as L, handdrawn as H, importer as IM
from .core import story as ST, qc as QC, video as V, projects as PJ, habits as HB, imaging as I
from . import setup as SETUP

VERSION = "0.2.0"
app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024 * 1024
_jobs = {}


def ok(**kw):
    return jsonify({"ok": True, **kw})


def err(msg, code=400):
    return jsonify({"ok": False, "error": str(msg)}), code


@app.errorhandler(Exception)
def on_error(e):
    code = getattr(e, "code", 500)
    if isinstance(code, int) and code < 500:
        return err(str(e), code)
    import traceback
    traceback.print_exc()
    return err(f"{type(e).__name__}: {e}", 500)


def _rgba_from_request(field="image"):
    f = request.files.get(field)
    if not f:
        return None
    return np.array(Image.open(io.BytesIO(f.read())).convert("RGBA"))


def _png_response(rgba, **headers):
    bio = io.BytesIO()
    Image.fromarray(rgba).save(bio, "PNG")
    bio.seek(0)
    r = send_file(bio, mimetype="image/png")
    for k, v in headers.items():
        r.headers[k] = v
    return r


# ---------- 정적 파일 ----------
@app.get("/")
def index():
    return send_from_directory(P.WEB, "index.html")


@app.get("/web/<path:p>")
def web(p):
    r = send_from_directory(P.WEB, p)
    r.headers["Cache-Control"] = "no-cache"
    return r


@app.get("/files/<path:p>")
def files(p):
    full = (P.DATA / p).resolve()
    if not str(full).startswith(str(P.DATA.resolve())) or not full.is_file():
        abort(404)
    r = send_file(full)
    r.headers["Cache-Control"] = "no-cache"
    return r


# ---------- 상태 ----------
@app.get("/api/state")
def state():
    return ok(version=VERSION, master=M.manifest(), masterVerify=M.verify(), counts=L.counts(),
              style=P.read_json(A.STYLE_JSON), analysis=P.read_json(A.ANALYSIS_JSON),
              characters={f.stem: P.read_json(f) for f in sorted(P.CHAR_DIR.glob("*.json"))},
              catalog=ST.CATALOG, library=L.load()["assets"],
              env={"ffmpeg": bool(V.ffmpeg_exe()), "python": sys.version.split()[0], "dataDir": str(P.DATA),
                   "externalAI": False, "sfxKinds": V.SFX_KINDS,
                   "audioFiles": sorted(f.name for f in P.AUDIO_DIR.glob("*") if f.suffix.lower() in (".mp3", ".wav", ".m4a", ".ogg"))})


@app.post("/api/master/register")
def master_register():
    """마스터 등록/교체. 교체는 confirm=yes 가 있어야 한다(사용자 승인). 이전 마스터는 versions/에 보존."""
    f = request.files.get("image")
    if not f:
        return err("이미지가 없습니다")
    replace = request.form.get("confirm") == "yes"
    tmp = P.CACHE_DIR / ("upload-master" + Path(f.filename or "m.png").suffix.lower())
    f.save(tmp)
    try:
        m = M.register(tmp, replace=replace, note=request.form.get("note", ""))
    except RuntimeError as e:
        return err(str(e), 409)
    SETUP.run(log=lambda *_: None)
    return ok(master=m)


# ---------- Style DNA / 캐릭터 ----------
@app.put("/api/style")
def style_put():
    body = request.get_json(force=True)
    new = body["style"]
    P.backup_file(A.STYLE_JSON, "edit")
    new.setdefault("history", []).append({"at": P.now_iso(), "by": "user", "what": body.get("what", "직접 편집")})
    new["status"] = "user-edited"
    P.write_json(A.STYLE_JSON, new)
    return ok(style=new)


@app.post("/api/style/reset")
def style_reset():
    P.backup_file(A.STYLE_JSON, "before-reset")
    return ok(style=A.build_style_profile(force=True))


@app.put("/api/characters/<cid>")
def char_put(cid):
    """정체성 프로필 수정(허용 오차·이름 등). 실측값(measured)·리그는 바꿀 수 없다."""
    fp = P.CHAR_DIR / f"{P.safe_name(cid)}.json"
    cur = P.read_json(fp)
    if not cur:
        return err("없는 캐릭터", 404)
    body = request.get_json(force=True)
    if body.get("confirm") != "yes":
        return err("정체성 프로필 변경은 사용자 승인이 필요합니다", 409)
    P.backup_file(fp, "edit")
    for k in ("name", "nickname", "traits"):
        if k in body:
            cur[k] = body[k]
    for key, tol in (body.get("tolerances") or {}).items():
        if key in cur["identity"]["locked"]:
            fld = "tolDeltaE" if "tolDeltaE" in cur["identity"]["locked"][key] else "tol"
            cur["identity"]["locked"][key][fld] = float(tol)
    for v, s in (body.get("views") or {}).items():
        if v in cur["views"] and s in ("user_approved", "auto_flip", "auto_estimate", "missing", "master"):
            if cur["views"][v] == "master" and s != "master":
                continue
            cur["views"][v] = s
    P.write_json(fp, cur)
    return ok(character=cur)


# ---------- 에셋 라이브러리 ----------
@app.patch("/api/assets/<aid>")
def asset_patch(aid):
    try:
        return ok(asset=L.update(aid, request.get_json(force=True)), counts=L.counts())
    except KeyError:
        return err("없는 에셋", 404)
    except PermissionError as e:
        return err(str(e), 403)


@app.delete("/api/assets/<aid>")
def asset_delete(aid):
    try:
        L.remove(aid)
    except PermissionError as e:
        return err(str(e), 403)
    return ok(counts=L.counts())


@app.post("/api/assets/import/preview")
def import_preview():
    f = request.files.get("image")
    if not f:
        return err("이미지가 없습니다")
    raw = f.read()
    opts = json.loads(request.form.get("opts", "{}"))
    rgba, rep = IM.process(raw, opts)
    hsh, dups = IM.find_duplicates(rgba)
    rep["duplicates"] = dups
    rep["analysis"] = S.analyze_asset(rgba)
    char = request.form.get("char") or None
    rep["qc"] = QC.check(rgba, char, request.form.get("fullBody") == "1")
    key = H.cache_key("imp", hsh, opts)
    I.save_png(rgba, P.CACHE_DIR / f"import-{key}.png")
    return ok(report=rep, preview=f"cache/import-{key}.png")


@app.post("/api/assets/import")
def import_commit():
    f = request.files.get("image")
    if not f:
        return err("이미지가 없습니다")
    meta = json.loads(request.form.get("meta", "{}"))
    opts = json.loads(request.form.get("opts", "{}"))
    a = IM.import_image(f.read(), f.filename or "import.png", meta, opts, svg_source=request.form.get("svg"))
    return ok(asset=a, counts=L.counts())


@app.post("/api/assets/<aid>/reprocess")
def asset_reprocess(aid):
    return ok(asset=IM.reprocess(aid, request.get_json(force=True).get("opts", {})))


@app.post("/api/assets/<aid>/edit")
def asset_edit(aid):
    """직접 수정한 그림 저장. 마스터 기준 에셋은 덮어쓰지 않고 새 사본 에셋(임시)을 만든다. 수정 기록도 남긴다."""
    a = L.get(aid)
    if not a:
        return err("없는 에셋", 404)
    after = _rgba_from_request("image")
    before = I.load_rgba(P.ASSET_DIR / a["files"]["processed"])
    meta = json.loads(request.form.get("meta", "{}"))
    if a["source"] == "master" or meta.get("asCopy"):
        nid = L.unique_id(aid + "_edit")
        rel = f"processed/{nid}.png"
        I.save_png(after, P.ASSET_DIR / rel)
        orel = f"original/{nid}.png"
        I.save_png(after, P.ASSET_DIR / orel)
        na = {**{k: v for k, v in a.items() if k not in ("rigVariants", "rigChar", "masterBBox", "versions")},
              "id": nid, "label": a["label"] + " (수정본)", "source": "edit", "status": "provisional",
              "files": {"original": orel, "processed": rel}, "derivedFrom": aid, "w": int(after.shape[1]), "h": int(after.shape[0]),
              "dhash": I.dhash(after), "analysis": S.analyze_asset(after), "versions": [], "favorite": False}
        L.put(na)
        target = na
    else:
        IM.save_new_version(a, after, why=meta.get("reason", "직접 수정"))
        L.put(a)
        target = a
    rec = HB.add_record(before, after, {"target": target["id"], "reason": meta.get("reason", ""), "strokes": meta.get("strokes"),
                                         "approved": False})
    return ok(asset=target, record=rec, counts=L.counts())


@app.post("/api/assets/composed")
def asset_composed():
    """표정/포즈 스튜디오에서 조합한 결과를 임시 에셋으로 등록(조합 레시피 포함)."""
    rgba = _rgba_from_request("image")
    meta = json.loads(request.form.get("meta", "{}"))
    aid = L.unique_id(meta.get("id") or "composed")
    rgba, _ = I.trim_alpha(rgba, pad=6)
    rel = f"processed/{aid}.png"
    I.save_png(rgba, P.ASSET_DIR / rel)
    shutil.copy2(P.ASSET_DIR / rel, P.ASSET_DIR / f"original/{aid}.png")
    a = {"id": aid, "label": meta.get("label", aid), "category": "pose", "chars": meta.get("chars", []),
         "pose": meta.get("pose", []), "expr": meta.get("expr", []), "view": meta.get("view", "r45"),
         "viewSource": meta.get("viewSource", "master"), "tags": meta.get("tags", []) + ["composed"],
         "source": "composed", "status": "provisional", "favorite": False, "flippable": True,
         "fullBody": meta.get("fullBody", True), "files": {"original": f"original/{aid}.png", "processed": rel},
         "w": int(rgba.shape[1]), "h": int(rgba.shape[0]), "upscale": 1, "recipe": meta.get("recipe"),
         "dhash": I.dhash(rgba), "analysis": S.analyze_asset(rgba), "versions": []}
    chars = meta.get("chars", [])
    a["qc"] = QC.check(rgba, chars[0] if len(chars) == 1 else None, meta.get("fullBody", True) and len(chars) == 1)
    L.put(a)
    return ok(asset=a, counts=L.counts())


# ---------- 손그림 보정 / Variation ----------
@app.post("/api/handdrawn/preview")
def hd_preview():
    params = json.loads(request.form.get("params", "{}"))
    seed = int(request.form.get("seed", 1))
    aid = request.form.get("asset")
    rgba = _rgba_from_request("image")
    if rgba is None and aid:
        rgba = I.load_rgba(P.ASSET_DIR / L.get(aid)["files"]["processed"])
    if rgba is None:
        return err("이미지가 없습니다")
    paper = (P.read_json(A.STYLE_JSON) or {}).get("paper", {}).get("color", "#fdf6ed")
    out, info = H.apply(rgba, params, seed, paper)
    return _png_response(out, **{"X-HD-Info": json.dumps(info)})


@app.get("/api/variation/<aid>")
def variation(aid):
    a = L.get(aid.split("__")[0])
    if not a:
        abort(404)
    variant = request.args.get("variant", "")
    rel = (a.get("rigVariants") or {}).get(variant) or a["files"]["processed"]
    strength = float(request.args.get("strength", 30))
    seed = int(request.args.get("seed", 1))
    if strength <= 0:
        return send_file(P.ASSET_DIR / rel)
    prot = []
    cid = a.get("rigChar")
    if cid:
        rig = (S.load_rig() or {}).get(cid, {})
        for e in rig.get("eyes", {}).values():
            prot.append((e["c"][0], e["c"][1], e["len"] * 0.9, 70))
        for lz in (rig.get("lens") or {}).values():
            prot.append(((lz[0] + lz[2]) / 2, (lz[1] + lz[3]) / 2, (lz[2] - lz[0]) * 0.7, (lz[3] - lz[1]) * 0.8))
        mz = rig.get("muzzle")
        if mz:
            prot.append((mz["c"][0], mz["c"][1], mz["r"][0], mz["r"][1]))
        if cid == "wife":
            prot.append((190, 130, 230, 160))    # 리본
    fp = H.cached("var", [rel, strength, seed, prot],
                  lambda: H.variation(I.load_rgba(P.ASSET_DIR / rel), strength, seed, prot))
    return send_file(fp)


# ---------- 스토리 ----------
@app.post("/api/story/structure")
def story_structure():
    b = request.get_json(force=True)
    st = ST.structure(b.get("text", ""), int(b.get("cuts", 4)))
    return ok(story=st, gaps=ST.detect_gaps(st))


@app.post("/api/story/gaps")
def story_gaps():
    return ok(gaps=ST.detect_gaps(request.get_json(force=True)["story"]))


@app.post("/api/story/prompt")
def story_prompt():
    return ok(prompt=ST.build_prompt(request.get_json(force=True)["need"]))


# ---------- 검수 ----------
@app.post("/api/qc")
def qc_route():
    aid = request.form.get("asset")
    rgba = _rgba_from_request("image")
    if rgba is None and aid:
        rgba = I.load_rgba(P.ASSET_DIR / L.get(aid)["files"]["processed"])
    if rgba is None:
        return err("이미지가 없습니다")
    rep = QC.check(rgba, request.form.get("char") or None, request.form.get("fullBody") == "1")
    if aid and request.form.get("save") == "1":
        L.update(aid, {"qc": rep})
    return ok(report=rep)


# ---------- 프로젝트 ----------
@app.get("/api/projects")
def projects_list():
    return ok(projects=PJ.list_projects())


@app.get("/api/projects/<pid>")
def project_get(pid):
    pj = PJ.load(pid)
    return ok(project=pj, snapshots=PJ.snapshots(pid)) if pj else err("없는 프로젝트", 404)


@app.put("/api/projects/<pid>")
def project_put(pid):
    b = request.get_json(force=True)
    pj = b["project"]
    pj["id"] = pid
    pj = PJ.save(pj, snapshot=bool(b.get("snapshot")), why=b.get("why", ""))
    return ok(id=pj["id"], updatedAt=pj["updatedAt"])


@app.post("/api/projects/<pid>/thumb")
def project_thumb(pid):
    f = request.files.get("image")
    d = P.PROJECT_DIR / P.safe_name(pid)
    if f and d.exists():
        Image.open(io.BytesIO(f.read())).convert("RGB").save(d / "thumb.jpg", quality=85)
    return ok()


@app.delete("/api/projects/<pid>")
def project_delete(pid):
    return ok(deleted=PJ.delete(pid))


@app.post("/api/projects/<pid>/duplicate")
def project_dup(pid):
    return ok(project=PJ.duplicate(pid))


@app.post("/api/projects/<pid>/restore")
def project_restore(pid):
    return ok(project=PJ.restore(pid, request.get_json(force=True)["snapshot"]))


@app.get("/api/projects/<pid>/export")
def project_export(pid):
    raw, pj = PJ.export_ctoon(pid)
    out = P.EXPORT_DIR / P.safe_name(pid)
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{P.file_title(pj.get('name', pid))}.ctoon").write_bytes(raw)
    return Response(raw, mimetype="application/zip",
                    headers={"Content-Disposition": f"attachment; filename={P.safe_name(pid)}.ctoon"})


@app.post("/api/projects/import")
def project_import():
    f = request.files.get("file")
    if not f:
        return err("파일이 없습니다")
    return ok(project=PJ.import_ctoon(f.read()))


# ---------- 내보내기 ----------
@app.post("/api/export/image")
def export_image():
    f = request.files.get("image")
    pid = P.safe_name(request.form.get("project", "misc"))
    name = P.file_title(request.form.get("name", "image"))
    ext = "png" if (f.mimetype or "").endswith("png") else "jpg"
    d = P.EXPORT_DIR / pid
    d.mkdir(parents=True, exist_ok=True)
    fp = d / f"{name}.{ext}"
    f.save(fp)
    im = Image.open(fp)
    return ok(file=f"exports/{pid}/{fp.name}", path=str(fp), size=list(im.size))


@app.get("/api/exports")
def exports_list():
    out = []
    for f in sorted(P.EXPORT_DIR.glob("*/*")):
        if f.is_file():
            out.append({"project": f.parent.name, "name": f.name, "file": f"exports/{f.parent.name}/{f.name}",
                        "size": f.stat().st_size, "path": str(f)})
    return ok(exports=out, dir=str(P.EXPORT_DIR))


@app.post("/api/open-folder")
def open_folder():
    """내보내기 폴더를 탐색기로 연다(Windows)."""
    d = P.EXPORT_DIR
    try:
        if os.name == "nt":
            os.startfile(str(d))  # noqa
        return ok(dir=str(d))
    except Exception as e:
        return err(e)


# ---------- 릴스 ----------
@app.post("/api/reels/start")
def reels_start():
    b = request.get_json(force=True)
    jid = f"reel-{P.stamp()}"
    d = P.CACHE_DIR / jid
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True)
    _jobs[jid] = {"dir": d, "fps": int(b.get("fps", 24)), "project": P.safe_name(b.get("project", "misc")), "n": 0}
    return ok(job=jid)


@app.post("/api/reels/<jid>/frame/<int:i>")
def reels_frame(jid, i):
    j = _jobs.get(jid)
    if not j:
        return err("없는 작업", 404)
    (j["dir"] / f"f_{i:05d}.jpg").write_bytes(request.get_data())
    j["n"] = max(j["n"], i + 1)
    return ok()


@app.post("/api/reels/<jid>/finish")
def reels_finish(jid):
    j = _jobs.get(jid)
    if not j:
        return err("없는 작업", 404)
    b = request.get_json(force=True)
    dur = j["n"] / j["fps"]
    wav = None
    if b.get("audio", {}).get("enabled", True):
        wav = V.mix_audio(dur, b.get("audio"), j["dir"] / "audio.wav")
    out = P.EXPORT_DIR / j["project"]
    out.mkdir(parents=True, exist_ok=True)
    mp4 = out / f"{P.file_title(b.get('name', 'reels'))}.mp4"
    V.encode(j["dir"], j["fps"], mp4, wav)
    info = V.probe(mp4)
    if not b.get("keepFrames"):
        shutil.rmtree(j["dir"], ignore_errors=True)
    _jobs.pop(jid, None)
    return ok(file=f"exports/{j['project']}/{mp4.name}", path=str(mp4), duration=dur, frames=j["n"], probe=info)


@app.post("/api/audio/preview")
def audio_preview():
    b = request.get_json(force=True)
    wav = V.mix_audio(float(b.get("duration", 12)), b.get("audio"), P.CACHE_DIR / "preview.wav")
    return send_file(wav, mimetype="audio/wav")


@app.post("/api/audio/upload")
def audio_upload():
    f = request.files.get("file")
    name = P.safe_name(Path(f.filename).stem) + Path(f.filename).suffix.lower()
    f.save(P.AUDIO_DIR / name)
    return ok(name=name)


# ---------- 사용자 수정 기록 ----------
@app.get("/api/habits")
def habits_list():
    return ok(records=HB.list_records(), **HB.suggestions())


@app.post("/api/habits/record")
def habits_record():
    before, after = _rgba_from_request("before"), _rgba_from_request("after")
    if before is None or after is None:
        return err("수정 전/후 이미지가 필요합니다")
    return ok(record=HB.add_record(before, after, json.loads(request.form.get("meta", "{}"))))


@app.patch("/api/habits/<rid>")
def habits_patch(rid):
    return ok(record=HB.update_record(rid, request.get_json(force=True)), **HB.suggestions())


@app.post("/api/habits/apply")
def habits_apply():
    b = request.get_json(force=True)
    if b.get("confirm") != "yes":
        return err("Style DNA 반영은 사용자 승인이 필요합니다", 409)
    cur = {s["id"]: s for s in HB.suggestions()["suggestions"]}
    if b["id"] not in cur:
        return err("유효하지 않은 제안", 404)
    return ok(style=HB.apply_suggestion(cur[b["id"]]))


@app.post("/api/habits/lora-dataset")
def habits_lora():
    return ok(manifest=HB.export_lora_dataset())


def main():
    for st in (sys.stdout, sys.stderr):       # 한글 Windows 콘솔(cp949)에서도 멈추지 않게
        try:
            st.reconfigure(errors="replace")
        except Exception:
            pass
    port = int(os.environ.get("COUPLETOON_PORT", "8765"))
    src = None
    if len(sys.argv) > 1 and Path(sys.argv[1]).exists():
        src = sys.argv[1]
    import socket
    with socket.socket() as sk:      # 이미 켜져 있으면 새로 띄우지 않고 브라우저만 연다
        sk.settimeout(0.5)
        if sk.connect_ex(("127.0.0.1", port)) == 0:
            print(f"이미 실행 중입니다 → http://127.0.0.1:{port}/")
            if os.environ.get("COUPLETOON_NO_BROWSER") != "1":
                webbrowser.open(f"http://127.0.0.1:{port}/")
            return
    SETUP.run(src)
    if os.environ.get("COUPLETOON_NO_BROWSER") != "1":
        threading.Timer(1.0, lambda: webbrowser.open(f"http://127.0.0.1:{port}/")).start()
    print(f"\n  CoupleToon Studio 실행 중 →  http://127.0.0.1:{port}/   (종료: 이 창에서 Ctrl+C)\n")
    try:
        from waitress import serve  # 있으면 사용(선택)
        serve(app, host="127.0.0.1", port=port, threads=8)
    except ImportError:
        app.run(host="127.0.0.1", port=port, threaded=True, debug=False)


if __name__ == "__main__":
    main()
