import pvporcupine
import sounddevice as sd
import numpy as np
import struct
import requests
import io
import wave
import time
import os
import sys

# --- CONFIGURATION ---
ACCESS_KEY = "YOUR_ACCESS_KEY_HERE"  # <--- REPLACE THIS WITH YOUR PICOVOICE KEY
BACKEND_URL = "http://localhost:8000/api/v1/process/audio"
RECORD_SECONDS = 5
SAMPLE_RATE = 16000 # Porcupine requires 16k
FRAME_LENGTH = 512

def record_audio(duration=5, fs=44100):
    print("🎤 Listening for command...")
    recording = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype='int16')
    sd.wait()
    print("✅ Recording complete.")
    
    # Save to buffer
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2) # 16-bit
        wf.setframerate(fs)
        wf.writeframes(recording.tobytes())
    
    buffer.seek(0)
    return buffer

def send_to_backend(audio_buffer):
    print("🚀 Sending to Luffy...")
    try:
        files = {'audio': ('command.wav', audio_buffer, 'audio/wav')}
        response = requests.post(BACKEND_URL, files=files)
        
        if response.status_code == 200:
            data = response.json()
            reply = data.get("assistant_reply", "")
            print(f"\n🏴‍☠️ Luffy: {reply}\n")
            
            # Simple TTS (Linux)
            os.system(f'espeak "{reply}"')
        else:
            print(f"❌ Error: {response.text}")
            
    except Exception as e:
        print(f"❌ Connection Error: {e}")

def main():
    try:
        porcupine = pvporcupine.create(
            access_key=ACCESS_KEY,
            keywords=['porcupine'] # Default free keyword
        )
    except Exception as e:
        print(f"❌ Error initializing Porcupine: {e}")
        print("Did you enter your AccessKey?")
        return

    print(f"\n👂 Luffy is listening for 'Porcupine'...")
    
    try:
        # Porcupine requires specific frame length
        with sd.InputStream(
            channels=1,
            samplerate=porcupine.sample_rate,
            dtype='int16',
            blocksize=porcupine.frame_length
        ) as stream:
            
            while True:
                # Read audio frame
                pcm, overflow = stream.read(porcupine.frame_length)
                pcm = pcm.flatten()
                
                # Detect Wake Word
                keyword_index = porcupine.process(pcm)
                
                if keyword_index >= 0:
                    print("\n🔥 WAKE WORD DETECTED!")
                    
                    # Stop listening stream temporarily to record high-quality audio
                    # Actually sounddevice handles streams well, but let's pause to avoid conflict
                    stream.stop()
                    
                    # Record Command
                    audio_buffer = record_audio(duration=RECORD_SECONDS)
                    
                    # Send to Backend
                    send_to_backend(audio_buffer)
                    
                    # Resume listening
                    print("\n👂 Listening again...")
                    stream.start()
                    
    except KeyboardInterrupt:
        print("\nStopping...")
    finally:
        porcupine.delete()

if __name__ == "__main__":
    main()
