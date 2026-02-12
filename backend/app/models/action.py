from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

class UserRequest(BaseModel):
    transcript: str = Field(..., description="The user's spoken command transript")
    context: Optional[Dict[str, Any]] = Field(default=None, description="App state, location, etc.")

class ActionResponse(BaseModel):
    success: bool
    type: str = Field(..., description="Type of response: 'action', 'chat', 'error', 'auth_request'")
    intent: str = Field(..., description="The detected intent (e.g., 'call_contact', 'take_photo', 'unlock_device')")
    parameters: Dict[str, Any] = Field(default_factory=dict, description="Parameters for the action")
    assistant_reply: str = Field(..., description="Response text for TTS")
    
    class Config:
        json_schema_extra = {
            "example": {
                "type": "action",
                "intent": "call_contact",
                "parameters": {"contact_name": "Rohan"},
                "assistant_reply": "Calling Rohan! Let's go!"
            }
        }
