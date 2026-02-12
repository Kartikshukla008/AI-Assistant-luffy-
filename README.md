# Luffy AI Assistant (Project Nova)

A next-generation, anime-styled voice assistant powered by Google Gemini and React Native.

## 🏴‍☠️ Features
- **Personality**: Monkey D. Luffy (One Piece).
- **Voice**: Real-time speech-to-text and anime TTS.
- **Mobile**: Android/iOS App with "Glassmorphism" UI.
- **Brain**: Python FastAPI + Gemini 1.5 Flash.

## 🚀 Quick Start

### 1. Backend (The Brain)
Term 1:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
*Make sure `.env` has your `GEMINI_API_KEY`!*

### 2. Mobile App (The Body)
Term 2:
```bash
cd mobile
npm install
npx react-native run-android
```
*Note: Make sure you have an Android Emulator running!*

## 📂 Project Structure
- `backend/app/agent/llm.py`: The AI Personality Logic.
- `mobile/src/screens/ChatScreen.tsx`: The Main UI.
- `mobile/src/api/client.ts`: Connection to Backend.

## 🛠 Status
- Backend: ✅ Tested & Working.
- Mobile: 🚧 Code ready, dependencies need install.
