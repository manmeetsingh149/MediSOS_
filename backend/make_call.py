from flask import Flask, Response
from twilio.rest import Client
from pyngrok import ngrok
import threading
import time
import sys
import json
import os

print(f"[DEBUG] Running make_call.py from: {os.path.abspath(__file__)}")

# ---------- Twilio Credentials ----------
TWILIO_ACCOUNT_SID = 'AC8fa32356af1ae67482c2c68a0a02467e'
TWILIO_AUTH_TOKEN = '18369d306af962c2a13220b8b703e9c0'
TWILIO_PHONE_NUMBER = '+13074174899'    # Your Twilio number
TO_PHONE_NUMBER = '+918920230448'       # Your verified/personal number

# ---------- Flask App ----------
app = Flask(__name__)

# Read user details from JSON file if provided
user_details = None
if len(sys.argv) > 1:
    profile_path = sys.argv[1]
    try:
        with open(profile_path, 'r') as f:
            user_details = json.load(f)
    except Exception as e:
        print(f"Error reading user profile: {e}")

# Helper to build message with user details
def spell_number(number):
    # Remove non-digits and join digits with spaces
    return ' '.join([digit for digit in str(number) if digit.isdigit()])

def build_emergency_message():
    if user_details:
        name = user_details.get('name', 'Unknown')
        blood_group = user_details.get('bloodGroup', 'Unknown')
        conditions = ', '.join(user_details.get('conditions', [])) or 'None'
        emergency_contact = user_details.get('emergencyContact', 'Unknown')
        # Format emergency contact for TTS
        spoken_contact = spell_number(emergency_contact)
        return f"Emergency Alert from Medi S O S. A user has triggered an S O S from their device. Immediate medical attention may be required. User Details: Name: {name}. Blood Group: {blood_group}. Conditions: {conditions}. Emergency Contact: {spoken_contact}. Please check the app dashboard or contact emergency services."
    else:
        return "Emergency Alert from Medi S O S. A user has triggered an S O S from their device. Immediate medical attention may be required. Please check the app dashboard or contact emergency services."

@app.route("/voice", methods=['GET', 'POST'])
def voice():
    return Response(f"""
    <Response>
        <Say voice=\"alice\" language=\"en-IN\">
            {build_emergency_message()}
        </Say>
    </Response>
    """, mimetype='text/xml')

FLASK_PORT = 5050  # Use 5050 to avoid conflicts

def run_flask():
    print(f"[INFO] Starting Flask server on port {FLASK_PORT}")
    app.run(port=FLASK_PORT)

def start_server_and_call():
    # Start Flask server in a separate thread
    flask_thread = threading.Thread(target=run_flask)
    flask_thread.daemon = True
    flask_thread.start()

    # Open ngrok tunnel on port 5050 (was 5000)
    print(f"[DEBUG] About to call ngrok.connect with port: {FLASK_PORT}")
    tunnel = ngrok.connect(FLASK_PORT)
    public_url = tunnel.public_url
    print("[NGROK] Public URL:", public_url)

    # Ensure the server is ready
    time.sleep(2)
    twiml_url = f"{public_url}/voice"

    # Call using Twilio
    client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
    call = client.calls.create(
        to=TO_PHONE_NUMBER,
        from_=TWILIO_PHONE_NUMBER,
        url=twiml_url
    )
    print("[TWILIO] Call initiated. SID:", call.sid)

    # Keep the main thread alive to keep Flask running
    flask_thread.join()

# ---------- Main ----------
if __name__ == "__main__":
    start_server_and_call() 