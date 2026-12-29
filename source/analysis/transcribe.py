from faster_whisper import WhisperModel
import json, subprocess, numpy as np
# decode via ffmpeg to 16k mono raw f32
raw = subprocess.run(["ffmpeg","-v","error","-i",r"E:\Binance vids\vids\christmas-magic\media\track.mp3","-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
print("samples", audio.shape)
model = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=8)
segs, info = model.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False, language="en")
out = []
for s in segs:
    words = [dict(w=w.word, s=round(w.start,2), e=round(w.end,2), p=round(w.probability,2)) for w in (s.words or [])]
    out.append(dict(s=round(s.start,2), e=round(s.end,2), text=s.text.strip(), words=words))
    print(f"[{s.start:6.2f} -> {s.end:6.2f}] {s.text.strip()}")
json.dump(out, open("words.json","w"), indent=1)
