import requests
import json
import sys

# Define the endpoint
url = "http://localhost:8000/api/v1/process"

# Define the payload (simulating a voice command)
payload = {
    "transcript": "Hello Luffy! who is your best crewmate??",
    "context": {"user_id": "123", "device": "Android"}
}

print(f"🚀 Sending request to Nova Backend at {url}...\n")

try:
    response = requests.post(url, json=payload)
    
    # Print the raw status code
    print(f"Status Code: {response.status_code}")
    
    # Check for success
    if response.status_code == 200:
        data = response.json()
        print("\n✅ SUCCESS! The Brain responded:\n")
        print(json.dumps(data, indent=2))
    else:
        print("\n⚠️ Request failed.")
        print(response.text)

except Exception as e:
    print(f"\n❌ Connection Error: {e}")
    print("Make sure the server is running on port 8000!")
