import google.generativeai as genai
from app.core.config import get_settings
import os

settings = get_settings()
genai.configure(api_key=settings.GEMINI_API_KEY)

print("🔍 Checking available Gemini models for your key...\n")

try:
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(f"✅ Found: {m.name}")
except Exception as e:
    print(f"❌ Error listing models: {e}")
