import numpy as np, librosa, json, sys
p = r"E:\Binance vids\vids\christmas-magic\media\track.mp3"
y, sr = librosa.load(p, sr=22050, mono=True)
print("dur", len(y)/sr)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
print("tempo", tempo, "nbeats", len(beats))
print("first beats", np.round(beats[:12],2))
hop=512
rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
cent = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=hop)[0]
# bass energy
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
bass = S[freqs<150].mean(0); mid = S[(freqs>=150)&(freqs<2000)].mean(0); high = S[freqs>=2000].mean(0)
# 1-second combined profile
sec = []
for s in range(int(np.ceil(len(y)/sr))):
    m = (t>=s)&(t<s+1)
    if m.sum()>0: sec.append(dict(s=s, rms=float(rms[m].mean()), bass=float(bass[m].mean()), mid=float(mid[m].mean()), high=float(high[m].mean()), cent=float(cent[m].mean())))
# print compact bar chart of rms and bass each second
mx = max(d['rms'] for d in sec); mb = max(d['bass'] for d in sec); mm=max(d['mid'] for d in sec)
for d in sec:
    print(f"{d['s']:3d}s rms {d['rms']:.4f} {'*'*int(40*d['rms']/mx):40s} bass {'+'*int(30*d['bass']/mb):30s} mid {'-'*int(20*d['mid']/mm):20s}")
json.dump(dict(tempo=float(tempo), beats=[float(b) for b in beats], sec=sec), open(r"E:\Binance vids\vids\christmas-magic\analysis\a1.json","w"))
