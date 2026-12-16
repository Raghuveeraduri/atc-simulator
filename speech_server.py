"""
Local-only ATC speech service for the simulator.
Run from C:\\Games\\atc-model:
    python -m uvicorn speech_server:app --host 127.0.0.1 --port 8000

Model files stay local and are never part of this repository.
"""
from __future__ import annotations

import io
import os
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel
from transformers import AutoModelForSpeechSeq2Seq, AutoProcessor
try:
    from piper_tts import PiperVoice
except ImportError:  # Piper versions before 1.9
    from piper import PiperVoice

BASE_DIR = Path(__file__).resolve().parent
WHISPER_DIR = Path(os.environ.get("ATC_WHISPER_DIR", BASE_DIR / "models" / "atc-whisper"))
PIPER_MODEL = Path(os.environ.get("PIPER_MODEL", BASE_DIR / "en_US-lessac-medium.onnx"))
SAMPLE_RATE = 16_000

if not WHISPER_DIR.exists():
    raise FileNotFoundError(f"Whisper model directory not found: {WHISPER_DIR}")
if not PIPER_MODEL.exists():
    raise FileNotFoundError(f"Piper voice model not found: {PIPER_MODEL}")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
DTYPE = torch.float16 if DEVICE == "cuda" else torch.float32

print(f"Loading local ATC Whisper on {DEVICE}...")
processor = AutoProcessor.from_pretrained(str(WHISPER_DIR), local_files_only=True)
whisper = AutoModelForSpeechSeq2Seq.from_pretrained(
    str(WHISPER_DIR),
    torch_dtype=DTYPE,
    device_map="auto" if DEVICE == "cuda" else None,
    low_cpu_mem_usage=True,
    attn_implementation="sdpa",
    local_files_only=True,
)
if DEVICE == "cpu":
    whisper.to("cpu")
whisper.eval()

print("Loading local Piper voice...")
piper_voice = PiperVoice.load(str(PIPER_MODEL))
print("Local Whisper + Piper ready.")

app = FastAPI(title="Local ATC Speech", version="1.0.0")


class SpeakRequest(BaseModel):
    text: str


@app.get("/health")
def health():
    return {
        "ok": True,
        "speech_to_text": "jacktol/whisper-large-v3-finetuned-for-ATC",
        "text_to_speech": PIPER_MODEL.name,
        "device": DEVICE,
    }


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".wav"):
        raise HTTPException(status_code=400, detail="Upload a WAV file.")
    raw = await file.read()
    try:
        audio, sample_rate = sf.read(io.BytesIO(raw), dtype="float32", always_2d=True)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not decode WAV audio: {exc}") from exc
    if sample_rate != SAMPLE_RATE:
        raise HTTPException(status_code=400, detail=f"Expected {SAMPLE_RATE} Hz WAV, received {sample_rate} Hz.")
    mono = np.mean(audio, axis=1).astype(np.float32)
    if mono.size == 0:
        raise HTTPException(status_code=400, detail="Audio file is empty.")

    inputs = processor(
        mono,
        sampling_rate=SAMPLE_RATE,
        return_tensors="pt",
        return_attention_mask=True,
    )
    input_device = next(whisper.parameters()).device
    inputs = {
        key: value.to(input_device, dtype=DTYPE) if value.is_floating_point() else value.to(input_device)
        for key, value in inputs.items()
    }
    with torch.inference_mode():
        ids = whisper.generate(
            **inputs,
            language="english",
            task="transcribe",
            max_new_tokens=128,
        )
    text = processor.batch_decode(ids, skip_special_tokens=True)[0]
    return {"text": text}


@app.post("/speak")
def speak(payload: SpeakRequest):
    # Piper receives precisely the text supplied; do not normalize or rewrite it.
    audio_buffer = io.BytesIO()
    with wave_writer_context(audio_buffer) as writer:
        piper_voice.synthesize_wav(payload.text, writer)
    return Response(content=audio_buffer.getvalue(), media_type="audio/wav")


class wave_writer_context:
    """Small context manager matching Piper's synthesize_wav writer contract."""
    def __init__(self, buffer: io.BytesIO):
        self.buffer = buffer
        self.writer = None

    def __enter__(self):
        import wave
        self.writer = wave.open(self.buffer, "wb")
        return self.writer

    def __exit__(self, exc_type, exc, tb):
        self.writer.close()
        return False
