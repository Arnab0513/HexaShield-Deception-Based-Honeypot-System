# 🛡️ HexaShield – Deception-Based Honeypot System

## 📌 Description
HexaShield is a deception-based cybersecurity project that simulates a fake login system to capture and analyze user behavior. Instead of authenticating users, the system logs all login attempts and identifies suspicious activities.

This project is based on the concept of a honeypot, where attackers interact with a controlled environment for monitoring purposes.

---

## 🚀 Features
- Fake login and signup interface
- Captures username, password, IP, and timestamp
- Detects suspicious and high-risk behavior
- Logs all activity in JSON format
- Dashboard for monitoring login attempts
- Professional and user-friendly UI

---

## 🧠 Detection Logic
The system classifies login attempts into:

- **Normal** → Regular behavior
- **Suspicious** → Weak or unusual inputs
- **High Risk** → Multiple attempts / brute force behavior
- **Honeypot Triggered** → Attacker-like activity detected

---

## 🛠️ Technologies Used
- Frontend: HTML, CSS, JavaScript
- Backend: Python (Flask)
- Storage: JSON

---

## ⚙️ How It Works
1. User enters login credentials
2. System captures input (no real authentication)
3. Backend processes data using detection logic
4. Data is stored in `logs.json`
5. Dashboard displays all captured activity

---

## ▶️ How to Run
1. Install Python (3.x)
2. Install Flask:
   ```bash
   pip install flask
3. Run the application:
python app.py
4. Open browser:
http://127.0.0.1:8080


## 📂 Project Structure
Honeypot/
│
├── app.py
├── data/
│   ├── logs.json
│   └── users.json
│
├── templates/
│   ├── login.html
│   ├── signup.html
│   ├── dashboard.html
│
├── static/
│   ├── style.css
│   └── script.js
│
└── README.md
