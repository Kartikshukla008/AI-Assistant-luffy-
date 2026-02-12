from fastapi import APIRouter, HTTPException
from app.models.action import UserRequest, ActionResponse
from app.agent.llm import process_user_intent

router = APIRouter()

@router.post("/process", response_model=ActionResponse)
async def process_command(request: UserRequest):
    """
    Process user voice command transcript
    
    1. Receives text
    2. Sends to LLM Agent
    3. Returns structured ActionResponse
    """
    try:
        response = await process_user_intent(request.transcript)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health_check():
    return {"status": "ok", "service": "Nova Backend"}

# Audio handling
from fastapi import UploadFile, File
import shutil
import tempfile
import os
from app.agent.llm import process_audio_intent

@router.post("/process/audio", response_model=ActionResponse)
async def process_audio(audio: UploadFile = File(...)):
    """
    Process user voice command (Audio File)
    
    1. Receives audio file (mp3, wav, m4a)
    2. Uploads to Gemini (Multimodal)
    3. Returns structured ActionResponse
    """
    try:
        # Determine suffix based on uploaded filename
        # Default to .mp3 if unknown, but Gemini handles most formats
        filename = audio.filename or "audio.mp3"
        suffix = os.path.splitext(filename)[1]
        if not suffix:
            suffix = ".mp3"
            
        # Create a temp file to store the upload
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_audio:
            shutil.copyfileobj(audio.file, temp_audio)
            temp_path = temp_audio.name
            
        try:
            # Send to LLM Agent
            response = await process_audio_intent(temp_path)
            return response
        finally:
            # Cleanup temp file
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
