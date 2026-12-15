"""실행 환경 점검: 파이썬·패키지·FFmpeg·GPU·메모리·디스크. 결과를 data/env_report.json 에 남긴다.
핵심 기능은 GPU 없이 동작한다(GPU는 참고 정보로만 기록)."""
import importlib
import importlib.metadata
import json
import os
import platform
import shutil
import subprocess
import sys

from .core import paths as P, video as V


def gather():
    rep = {"checkedAt": P.now_iso(), "os": f"{platform.system()} {platform.release()}", "python": sys.version.split()[0],
           "pythonOk": sys.version_info >= (3, 10), "packages": {}, "cpuCount": os.cpu_count()}
    for mod, name in (("flask", "flask"), ("PIL", "pillow"), ("numpy", "numpy"), ("cv2", "opencv"), ("imageio_ffmpeg", "imageio-ffmpeg")):
        try:
            importlib.import_module(mod)
            dist = {"PIL": "pillow", "cv2": "opencv-python-headless", "imageio_ffmpeg": "imageio-ffmpeg"}.get(mod, mod)
            try:
                rep["packages"][name] = importlib.metadata.version(dist)
            except Exception:
                rep["packages"][name] = "ok"
        except Exception as e:  # noqa
            rep["packages"][name] = f"없음 ({e.__class__.__name__})"
    ff = V.ffmpeg_exe()
    rep["ffmpeg"] = ff or None
    if ff:
        try:
            out = subprocess.run([ff, "-version"], capture_output=True, text=True, timeout=15).stdout.splitlines()[0]
            rep["ffmpegVersion"] = out
        except Exception:
            pass
    rep["gpu"] = None
    smi = shutil.which("nvidia-smi")
    if smi:
        try:
            r = subprocess.run([smi, "--query-gpu=name,memory.total", "--format=csv,noheader"], capture_output=True, text=True, timeout=10)
            rep["gpu"] = r.stdout.strip() or None
        except Exception:
            pass
    try:
        du = shutil.disk_usage(P.DATA if P.DATA.exists() else P.ROOT)
        rep["diskFreeGB"] = round(du.free / 1e9, 1)
    except Exception:
        pass
    try:
        if platform.system() == "Windows":
            import ctypes

            class MS(ctypes.Structure):
                _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong)] + [(n, ctypes.c_ulonglong) for n in
                            ("ullTotalPhys", "ullAvailPhys", "ullTotalPageFile", "ullAvailPageFile", "ullTotalVirtual", "ullAvailVirtual", "ullAvailExtendedVirtual")]
            ms = MS()
            ms.dwLength = ctypes.sizeof(MS)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(ms))
            rep["ramGB"] = round(ms.ullTotalPhys / 1e9, 1)
        else:
            rep["ramGB"] = round(os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 1e9, 1)
    except Exception:
        pass
    missing = [k for k, v in rep["packages"].items() if str(v).startswith("없음")]
    rep["ok"] = rep["pythonOk"] and not [m for m in missing if m != "imageio-ffmpeg"]
    rep["notes"] = []
    if not ff:
        rep["notes"].append("FFmpeg이 없어 릴스 MP4를 만들 수 없습니다. 'pip install imageio-ffmpeg' 또는 FFmpeg 설치가 필요합니다.")
    rep["notes"].append("GPU: " + (rep["gpu"] or "감지되지 않음") + " — 이 프로그램의 핵심 기능은 GPU를 쓰지 않습니다(CPU만으로 동작).")
    if rep.get("ramGB") and rep["ramGB"] < 6:
        rep["notes"].append("메모리가 6GB 미만입니다. 고해상도(2배) 내보내기가 느릴 수 있습니다.")
    return rep


def main():
    for st in (sys.stdout, sys.stderr):       # 한글 Windows 콘솔(cp949)에서도 멈추지 않게
        try:
            st.reconfigure(errors="replace")
        except Exception:
            pass
    P.ensure_dirs()
    rep = gather()
    P.write_json(P.DATA / "env_report.json", rep)
    print(json.dumps(rep, ensure_ascii=True, indent=1))
    print("\nENV CHECK:", "OK" if rep["ok"] else "PROBLEM - see above")
    return 0 if rep["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
