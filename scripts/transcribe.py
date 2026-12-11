"""Transcribe the speech in a video or audio file (for reference videos with a voiceover).

    python3 -I scripts/transcribe.py <video-or-audio> [--model base.en|small.en|medium.en] [--words]

Uses faster-whisper. The model downloads from Hugging Face the first time (hosts allowed in the
environment). Audio is decoded with ffmpeg and passed as samples, which avoids a PyAV version clash.
--words prints each word with its start time (useful for timing captions or matching cuts to speech).
"""
import argparse
import subprocess

import numpy as np
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("--model", default="base.en")
ap.add_argument("--words", action="store_true")
a = ap.parse_args()

pcm = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", a.src, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
    capture_output=True, check=True,
).stdout
audio = np.frombuffer(pcm, dtype=np.float32)
model = WhisperModel(a.model, device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio, word_timestamps=a.words)
for s in segments:
    if a.words:
        for w in s.words:
            print(f"{w.start:7.2f}  {w.word.strip()}")
    else:
        print(f"[{s.start:6.1f}-{s.end:6.1f}] {s.text.strip()}")
