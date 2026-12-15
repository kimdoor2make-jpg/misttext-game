"""릴스 영상: 브라우저가 그린 프레임(JPEG) + 합성 오디오(WAV) → FFmpeg로 MP4.

배경음악과 효과음은 이 파일에서 직접 합성한다(외부 음원 없음 → 저작권 문제 없음).
사용자가 자신의 음악 파일을 data/audio/에 넣어 고를 수도 있다."""
import json
import shutil
import subprocess
from pathlib import Path
import wave
import numpy as np
from . import paths as P

SR = 44100


def ffmpeg_exe():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def _env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1.0) * np.exp(-t / r)


def _pluck(freq, dur, bright=0.5):
    """부드러운 우쿨렐레/마림바 느낌의 음."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.12) \
        + 0.12 * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t / 0.06)
    return s * _env(n, 0.004, dur * 0.38)


def _note(name):
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    n = names[name[0]] + (1 if "#" in name else 0)
    octv = int(name[-1])
    return 440.0 * 2 ** ((n - 9) / 12 + (octv - 4))


def synth_bgm(duration, bpm=92, mood="warm", seed=3):
    """잔잔한 일상툰용 배경음(자체 합성). C–Am–F–G 아르페지오 + 짧은 멜로디."""
    rng = np.random.default_rng(seed)
    beat = 60.0 / bpm
    out = np.zeros(int(SR * (duration + 2)), np.float32)
    prog = {"warm": [["C3", "E4", "G4", "C5"], ["A2", "E4", "A4", "C5"], ["F2", "F4", "A4", "C5"], ["G2", "D4", "G4", "B4"]],
            "calm": [["F2", "A4", "C5", "E5"], ["C3", "G4", "C5", "E5"], ["D3", "F4", "A4", "D5"], ["G2", "G4", "B4", "D5"]]}.get(mood) \
        or [["C3", "E4", "G4", "C5"]]
    mel_pool = ["E5", "G5", "A5", "G5", "E5", "D5", "C5", "D5"]
    t, bar = 0.0, 0
    while t < duration:
        ch = prog[bar % len(prog)]
        # 베이스(첫 박) + 아르페지오(8분음)
        _add(out, t, _pluck(_note(ch[0]), beat * 3.5, 0.2) * 0.5)
        for i in range(8):
            nt = ch[1 + (i % 3)] if i % 4 != 3 else ch[3]
            _add(out, t + i * beat / 2 + rng.uniform(-0.006, 0.006), _pluck(_note(nt), beat * 1.2, 0.6) * (0.26 if i % 2 else 0.32))
        if bar % 2 == 1:   # 두 마디마다 짧은 멜로디
            for i, k in enumerate(rng.choice(len(mel_pool), 3)):
                _add(out, t + (1 + i) * beat, _pluck(_note(mel_pool[k]), beat * 1.6, 0.9) * 0.22)
        t += beat * 4
        bar += 1
    out = out[:int(SR * duration)]
    fade = int(SR * 0.8)
    if len(out) > fade * 2:
        out[:int(SR * 0.15)] *= np.linspace(0, 1, int(SR * 0.15))
        out[-fade:] *= np.linspace(1, 0, fade)
    return out


def _add(buf, t, s):
    i = int(max(t, 0) * SR)
    j = min(i + len(s), len(buf))
    if j > i:
        buf[i:j] += s[:j - i]


def synth_sfx(kind):
    if kind == "pop":       # 말풍선 등장
        n = int(SR * 0.12); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (420 + 900 * t / 0.12) * t) * _env(n, 0.002, 0.04) * 0.6
    if kind == "ding":
        n = int(SR * 0.7); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * _env(n, 0.002, 0.22) * 0.35
    if kind == "whoosh":    # 컷 전환
        n = int(SR * 0.35)
        x = np.random.default_rng(5).standard_normal(n)
        x = np.convolve(x, np.ones(60) / 60, mode="same")
        return x * np.sin(np.linspace(0, np.pi, n)) ** 2 * 1.4
    if kind == "thud":      # 털썩
        n = int(SR * 0.3); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (130 - 180 * t) * t) * _env(n, 0.003, 0.09) * 0.9
    if kind == "blip":      # 뿅(하트 등)
        n = int(SR * 0.22); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (660 + 1400 * t) * t) * _env(n, 0.004, 0.08) * 0.45
    if kind == "boing":
        n = int(SR * 0.4); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (300 + 120 * np.sin(2 * np.pi * 9 * t)) * t) * _env(n, 0.004, 0.14) * 0.5
    return np.zeros(1)


SFX_KINDS = ["pop", "ding", "whoosh", "thud", "blip", "boing"]


def mix_audio(duration, spec, out_wav):
    """spec: {bgm: {kind:'warm'|'calm'|'none'|'file', file, volume}, sfx:[{t, kind, volume}]}"""
    buf = np.zeros(int(SR * duration), np.float32)
    bgm = (spec or {}).get("bgm") or {"kind": "warm"}
    vol = float(bgm.get("volume", 0.55))
    if bgm.get("kind") == "file" and bgm.get("file"):
        src = P.AUDIO_DIR / Path(str(bgm["file"])).name      # data/audio/ 안의 파일만 사용
        if src.exists():
            raw = subprocess.run([ffmpeg_exe(), "-v", "error", "-i", str(src), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-t",
                                  str(duration), "-"], capture_output=True).stdout
            x = np.frombuffer(raw, np.float32)[:len(buf)]
            buf[:len(x)] += x * vol
            fade = int(SR * 0.8)
            buf[-fade:] *= np.linspace(1, 0, fade)
    elif bgm.get("kind") not in ("none", None):
        buf += synth_bgm(duration, mood=bgm.get("kind", "warm")) * vol
    for s in (spec or {}).get("sfx", []):
        _add(buf, float(s["t"]), synth_sfx(s.get("kind", "pop")).astype(np.float32) * float(s.get("volume", 0.7)))
    peak = float(np.abs(buf).max()) or 1.0
    if peak > 0.95:
        buf *= 0.95 / peak
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(stereo.tobytes())
    return out_wav


def encode(frames_dir, fps, out_mp4, audio_wav=None, pattern="f_%05d.jpg"):
    exe = ffmpeg_exe()
    if not exe:
        raise RuntimeError("FFmpeg를 찾을 수 없습니다. install.bat를 다시 실행하거나 FFmpeg를 설치해 주세요.")
    cmd = [exe, "-y", "-v", "error", "-framerate", str(fps), "-i", str(frames_dir / pattern)]
    if audio_wav:
        cmd += ["-i", str(audio_wav)]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(fps),
            "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-movflags", "+faststart"]
    if audio_wav:
        cmd += ["-c:a", "aac", "-b:a", "160k", "-shortest"]
    cmd += [str(out_mp4)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("FFmpeg 오류: " + r.stderr[-800:])
    return out_mp4


def probe(path):
    exe = shutil.which("ffprobe")
    if not exe:      # Windows(imageio-ffmpeg)에는 ffprobe가 없으므로 ffmpeg -i 출력에서 읽는다
        import re
        r = subprocess.run([ffmpeg_exe(), "-hide_banner", "-i", str(path)], capture_output=True, text=True, encoding="utf-8", errors="replace")
        streams = []
        m = re.search(r"Video: (\w+).*?(\d{3,5})x(\d{3,5})", r.stderr)
        if m:
            streams.append({"codec_name": m.group(1), "width": int(m.group(2)), "height": int(m.group(3))})
        m = re.search(r"Audio: (\w+)", r.stderr)
        if m:
            streams.append({"codec_name": m.group(1)})
        return {"streams": streams}
    r = subprocess.run([exe, "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames",
                        "-of", "json", str(path)], capture_output=True, text=True)
    try:
        return json.loads(r.stdout)
    except Exception:
        return None
