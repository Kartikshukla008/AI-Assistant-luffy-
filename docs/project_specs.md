# AI Voice Assistant - Nova

## Overview
Next-generation, mobile-first digital assistant designed to execute real device actions such as calling, opening apps, playing music, clicking photos, reading notifications, and more — completely through voice commands.

## Unique Selling Points
- **Anime-styled voice (Luffy-inspired)** using AI TTS.
- **Deep Android/iOS device integration** (Native Modules).
- **Real-time STT/TTS** (Whisper + ElevenLabs).
- **Customizable Personality**.
- **Agentic capabilities** (LLM-powered).

## Architecture Layers
1. **Mobile Client (React Native)**
    - Voice recording
    - Hotword detection
    - Device output (UI + TTS)
2. **Speech Layer**
    - STT: Whisper API
    - TTS: ElevenLabs/PlayHT
3. **Backend (Python FastAPI)**
    - LLM Processing (Agent, Intent Detection)
    - Memory Engine (Redis + Qdrant)
4. **Device Action Executor (Native Modules)**
    - Android: Calls, Apps, Music, Camera, etc.
    - iOS: SiriKit, App Services.

## Tech Stack
- **Frontend**: React Native + TypeScript, Native Modules (Kotlin/Swift), React Query, Zustand.
- **Backend**: FastAPI, PostgreSQL, Redis, Qdrant, Pydantic, Async HTTPX.
- **AI**: Whisper STT, GPT-4/Llama, ElevenLabs TTS, Sentence Transformers.

## Features
1. **Voice Interaction**: "Hey Nova!", Live speech usage.
2. **AI Personality Engine**: Adjusts humor, empathy, tone.
3. **LLM Agent**: Generates JSON workflows for actions.
4. **Real Device Automation**: 
    - Android: Full control.
    - iOS: Limited control.
5. **Memory Engine**: Short-term (Redis) + Long-term (Qdrant).

## Workflow Example
User: "Take a picture and send it to Neha."
1. Hotword -> Mic On.
2. Audio -> Whisper STT.
3. Backend -> LLM -> JSON Action (`take_photo`, `send_contact`).
4. Android Native Module -> Camera -> Capture -> Share.
5. TTS Reply -> "Shishishi! Sent it to Neha!"
