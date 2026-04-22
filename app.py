from flask import Flask, request, jsonify, session, redirect, url_for, render_template
import json
import os
import time
from datetime import datetime, timedelta
from collections import defaultdict

app = Flask(__name__, template_folder='templates', static_folder='static')
app.secret_key = 'sentinel_secure_key_2024_xK9mP3nQ'

DATA_DIR = 'data'
LOGS_FILE = os.path.join(DATA_DIR, 'logs.json')
os.makedirs(DATA_DIR, exist_ok=True)

attempt_tracker = defaultdict(list)

def analyze_attempt(username, password, ip, is_honeypot=False):
    now = time.time()
    attempt_tracker[ip] = [t for t in attempt_tracker[ip] if now - t < 300]
    attempt_tracker[ip].append(now)
    count = len(attempt_tracker[ip])
    
    status = 'normal'
    flags = []
    
    if is_honeypot:
        flags.append('honeypot_triggered')
        status = 'suspicious'
    
    if count >= 5:
        flags.append('brute_force_detected')
        status = 'highly_suspicious'
    elif count >= 3:
        flags.append('multiple_attempts')
        status = 'suspicious'
        
    common_payloads = ["'", '"', '--', 'or 1=1', 'admin', 'root']
    for p in common_payloads:
        if p in username.lower() or p in password.lower():
            flags.append('injection_attempt')
            status = 'highly_suspicious'
            break

    # IST Timestamp
    now_ist = datetime.utcnow() + timedelta(hours=5, minutes=30)
    timestamp_ist = now_ist.strftime("%d/%m/%Y, %H:%M:%S IST")

    log_entry = {
        'id': int(time.time() * 1000),
        'type': 'honeypot' if status == 'highly_suspicious' or is_honeypot else ('suspicious' if status == 'suspicious' else 'normal'),
        'username': username,
        'password': password,
        'ip': ip,
        'timestamp': timestamp_ist,
        'status': status,
        'flags': flags,
        'attempt_count': count,
        'user_agent': request.headers.get('User-Agent', 'Unknown')
    }

    try:
        if os.path.exists(LOGS_FILE):
            with open(LOGS_FILE, 'r') as f:
                logs = json.load(f)
        else:
            logs = []
    except:
        logs = []
        
    logs.insert(0, log_entry)
    with open(LOGS_FILE, 'w') as f:
        json.dump(logs, f, indent=2)
    
    return status

@app.route('/')
def index():
    return redirect('/login')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'GET':
        return render_template('login.html')
    
    data = request.get_json(silent=True) or request.form
    username = data.get('username', 'Guest')
    password = data.get('password', '')
    
    analyze_attempt(username, password, request.remote_addr)
    session['user'] = username
    
    return jsonify({"success": True, "redirect": "/dashboard"})

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    # Honeypot: signup acts same as login
    data = request.get_json(silent=True) or request.form
    username = data.get('username', 'Guest')
    password = data.get('password', '')
    
    analyze_attempt(username, password, request.remote_addr)
    session['user'] = username
    
    return jsonify({"success": True, "redirect": "/dashboard"})

@app.route('/dashboard')
def dashboard():
    try:
        with open(LOGS_FILE, 'r') as f:
            logs = json.load(f)
    except:
        logs = []
    
    user = session.get('user', 'Guest')
    return render_template("dashboard.html", logs=logs, user=user)

@app.route('/logs')
def get_logs():
    try:
        with open(LOGS_FILE, 'r') as f:
            logs = json.load(f)
    except:
        logs = []
    
    # Calculate stats for the dashboard
    stats = {
        'total': len(logs),
        'honeypot': sum(1 for l in logs if l.get('type') == 'honeypot'),
        'suspicious': sum(1 for l in logs if l.get('status') in ['suspicious', 'highly_suspicious']),
        'highly_suspicious': sum(1 for l in logs if l.get('status') == 'highly_suspicious'),
    }
    return jsonify({"logs": logs[:100], "stats": stats})

@app.route('/clear-logs', methods=['POST'])
def clear_logs():
    with open(LOGS_FILE, 'w') as f:
        json.dump([], f)
    return jsonify({"success": True})

@app.route('/logout')
def logout():
    session.clear()
    return redirect('/login')

if __name__ == '__main__':
    app.run(debug=True, port=8080)