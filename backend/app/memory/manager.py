import json
import os
import time

MEMORY_FILE = "app/memory/luffy_memory.json"

class MemoryManager:
    def __init__(self):
        # Create memory directory if not exists
        os.makedirs(os.path.dirname(MEMORY_FILE), exist_ok=True)
        self.load_memory()
    
    def load_memory(self):
        if os.path.exists(MEMORY_FILE):
            try:
                with open(MEMORY_FILE, 'r') as f:
                    self.data = json.load(f)
            except json.JSONDecodeError:
                self.data = {"auth": {"last_authenticated": 0}}
        else:
            self.data = {"auth": {"last_authenticated": 0}}

    def save_memory(self):
        with open(MEMORY_FILE, 'w') as f:
            json.dump(self.data, f, indent=4)

    def set_authenticated(self):
        self.data["auth"]["last_authenticated"] = time.time()
        self.save_memory()

    def is_authenticated(self, timeout=300) -> bool:
        last_auth = self.data.get("auth", {}).get("last_authenticated", 0)
        return (time.time() - last_auth) < timeout

memory_manager = MemoryManager()
