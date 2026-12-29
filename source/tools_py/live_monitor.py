"""Live render progress writer for out/live/index.html.

Reads out/live/job.json on every tick (so the job can be switched without restarting):
  { "label": "...", "log": "path to capture/encode log", "total": 2760,
    "outfile": "out/preview/christmas-magic.mp4", "started": epoch seconds }
Writes out/live/status.json (frames done, rate, ETA, stage, last log lines, cache count).
"""
import json
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, 'out', 'live')
JOB = os.path.join(LIVE, 'job.json')
STATUS = os.path.join(LIVE, 'status.json')
CACHE = os.path.join(ROOT, 'out', 'cache')
FRAME_RE = re.compile(r'^\s*(\d+)\s*/\s*(\d+)\s*$')


def read_text(path):
    try:
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            return f.read()
    except OSError:
        return ''


def cache_count():
    n = 0
    try:
        for _, _, files in os.walk(CACHE):
            n += len(files)
    except OSError:
        pass
    return n


def main():
    samples = []  # (time, frames) for the rate window
    last_frames = 0
    last_job = None
    while True:
        job = None
        try:
            with open(JOB, 'r', encoding='utf-8') as f:
                job = json.load(f)
        except Exception:
            job = None
        if not job:
            time.sleep(1.0)
            continue
        key = (job.get('label'), job.get('log'), job.get('started'))
        if key != last_job:
            last_job = key
            samples = []
            last_frames = 0
        total = int(job.get('total') or 2760)
        text = read_text(job.get('log', ''))
        lines = [ln.rstrip() for ln in text.splitlines() if ln.strip()]
        frames = 0
        for ln in lines:
            m = FRAME_RE.match(ln)
            if m:
                frames = max(frames, int(m.group(1)))
        now = time.time()
        started = float(job.get('started') or now)
        outfile = job.get('outfile') or ''
        abs_out = os.path.join(ROOT, outfile) if outfile else ''
        out_exists = bool(abs_out) and os.path.exists(abs_out)

        # Stage detection
        tail_text = '\n'.join(lines[-40:])
        if out_exists and (frames >= total or job.get('autoDone', True)):
            stage = 'Done — video file ready'
            done = True
        elif frames >= total:
            stage = 'Encoding H.264 + AAC, loudness audit, review sheets…'
            done = False
        elif any(tag in tail_text for tag in ('encode', 'Encoding', 'audit')):
            stage = 'Encoding / auditing…'
            done = False
        else:
            stage = job.get('stage') or 'Capturing frames (headless Chromium, WebGL)'
            done = False

        if frames > 0:
            samples.append((now, frames))
            cutoff = now - 45
            samples = [(t, f) for t, f in samples if t >= cutoff]
        rate = 0.0
        if len(samples) >= 2 and samples[-1][1] > samples[0][1]:
            rate = (samples[-1][1] - samples[0][1]) / max(1e-6, samples[-1][0] - samples[0][0])
        remaining = max(0, total - frames)
        if done:
            eta = 0
        elif rate > 0.01:
            eta = remaining / rate
        else:
            eta = None
        if done:
            rate_show = None
        else:
            rate_show = rate if rate > 0.01 else None
        status = {
            'label': job.get('label') or 'Render',
            'outfile': outfile,
            'outfileExists': out_exists,
            'frames': frames,
            'total': total,
            'cacheFiles': cache_count() if not done else 0,
            'stage': stage,
            'done': done,
            'elapsed': (now - started) if not done else float(job.get('doneElapsed') or (now - started)),
            'rate': rate_show,
            'eta': eta,
            'updated': int(now * 1000),
            'log': lines[-8:],
        }
        tmp = STATUS + '.tmp'
        try:
            with open(tmp, 'w', encoding='utf-8') as f:
                json.dump(status, f)
            os.replace(tmp, STATUS)
        except OSError:
            pass
        time.sleep(1.5)


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(0)
