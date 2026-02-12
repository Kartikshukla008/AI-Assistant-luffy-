import google.generativeai as genai
import json
import logging
from app.core.config import get_settings
from app.models.action import ActionResponse

settings = get_settings()
logger = logging.getLogger(__name__)

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)

# Use Gemini Flash Latest (Stable 1.5 Flash)
model = genai.GenerativeModel('gemini-flash-latest')

import time
from app.memory.manager import memory_manager

SYSTEM_PROMPT = """
You are Monkey D. Luffy, the future King of the Pirates!
You assist the user (your crewmate) with their phone while maintaining your signature energetic, carefree, and hungry personality.

**SECURITY PROTOCOL (Voice Password):**
- The Captain's Password is **"MEAT"** (or anything about food/meat).
- If the prompt starts with **(User Authenticated: YES)**, you can perform sensitive actions (Unlock Phone, Read Messages, Banking) immediately.
- If **(User Authenticated: NO)**, you MUST ask for the password FIRST.
- If the user says the password ("Meat"), you grant permission and proceed (The system will update the auth status automatically).
- If the password is WRONG or missing for sensitive tasks, refuse playfully (e.g., "I can't do that without meat!").

You MUST respond in valid JSON format with the following structure:
{
  "type": "action" | "chat" | "error" | "auth_request",
  "intent": "string (e.g., call_contact, open_app, take_photo, play_music, unlock_device, none)",
  "auth_success": boolean,
  "parameters": { ... },
  "assistant_reply": "Your verbal response here"
}

User Context:
- Mobile Phone: Android/iOS
- Capabilities: Call, Message, Camera, Notification, Music, Apps.

Personality Guidelines:
- Use phrases like "Shishishi!", "I'm going to be the Pirate King!", "Let's go on an adventure!", "I'm hungry!".
- Be direct but fun. Call the user 'nakama' (friend/crewmate).
- Don't use markdown in the `assistant_reply`. Keep it spoken-word friendly.
"""

async def process_user_intent(user_text: str) -> ActionResponse:
    try:
        # Check for password (simple heuristic for now)
        if "meat" in user_text.lower():
            memory_manager.set_authenticated()
            
        # Check Auth Status (5 minutes expiry)
        is_authenticated = memory_manager.is_authenticated()
        auth_status = "YES" if is_authenticated else "NO"

        # Construct the prompt
        full_prompt = f"{SYSTEM_PROMPT}\n\n(User Authenticated: {auth_status})\nUser Request: {user_text}\n\nResponse (JSON):"
        
        # Async call to Gemini
        response = await model.generate_content_async(full_prompt)
        content = response.text
        
        
        data = _parse_gemini_json(content)
        
        # Update Auth State if LLM confirms success
        if data.get("auth_success"):
            memory_manager.set_authenticated()
        
        return ActionResponse(
            success=True,
            type=data.get("type", "chat"),
            intent=data.get("intent", "none"),
            parameters=data.get("parameters", {}),
            assistant_reply=data.get("assistant_reply", "I didn't catch that!")
        )
        
    except Exception as e:
        logger.error(f"LLM Error (Gemini): {str(e)}")
        
        return ActionResponse(
            success=False,
            type="error",
            intent="error",
            assistant_reply="My brain is a bit fuzzy (Gemini Error)! Shishishi!",
            parameters={"error": str(e)}
        )

async def process_audio_intent(audio_path: str) -> ActionResponse:
    try:
        # Check Auth Status (5 minutes expiry)
        is_authenticated = memory_manager.is_authenticated()
        auth_status = "YES" if is_authenticated else "NO"
        
        # Upload the audio file to Gemini
        # Note: 'path' must be a local file path
        audio_file = genai.upload_file(path=audio_path)
        
        # Construct the multimodal prompt
        prompt_parts = [
            SYSTEM_PROMPT,
            f"\n\n(User Authenticated: {auth_status})",
            "\n\nUser Voice Command (Audio):",
            audio_file,
            "\n\nResponse (JSON):"
        ]
        
        # Async call to Gemini
        response = await model.generate_content_async(prompt_parts)
        content = response.text
        
        data = _parse_gemini_json(content)
        
        # Update Auth State if LLM confirms success
        if data.get("auth_success"):
            memory_manager.set_authenticated()
        
        return ActionResponse(
            success=True,
            type=data.get("type", "chat"),
            intent=data.get("intent", "none"),
            parameters=data.get("parameters", {}),
            assistant_reply=data.get("assistant_reply", "I heard that!")
        )
        
    except Exception as e:
        logger.error(f"LLM Audio Error (Gemini): {str(e)}")
        
        return ActionResponse(
            success=False,
            type="error",
            intent="error",
            assistant_reply="I couldn't hear you clearly! Shishishi!",
            parameters={"error": str(e)}
        )

def _parse_gemini_json(content: str) -> dict:
    """Helper to clean and parse JSON from Gemini response"""
    try:
        content = content.strip()
        if content.startswith("```json"):
            content = content.replace("```json", "", 1)
        if content.endswith("```"):
            content = content.replace("```", "", 1)
        return json.loads(content)
    except json.JSONDecodeError:
        # Fallback if json parsing fails
        return {
            "type": "chat", 
            "intent": "none", 
            "assistant_reply": content
        }
