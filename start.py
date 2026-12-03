#!/usr/bin/env python3
"""
EDU-Sandbox Runner
Starts the web application at http://localhost:5173 and opens the browser.
"""

import os
import sys
import subprocess
import time
import webbrowser
import socket

PORT = 5173
URL = f"http://localhost:{PORT}"
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def main():
    print(f"==================================================")
    print(f"🎓 EDU-Sandbox Starter (Southern Border Provinces)")
    print(f"==================================================")

    process = None
    if is_port_in_use(PORT):
        print(f"✅ Port {PORT} is already running!")
    else:
        print(f"🚀 Starting development server on port {PORT}...")
        # Start Vite dev server
        process = subprocess.Popen(
            ["npm", "run", "dev", "--", "--host"],
            cwd=FRONTEND_DIR
        )

        # Wait up to 10 seconds for port to become active
        for _ in range(20):
            time.sleep(0.5)
            if is_port_in_use(PORT):
                break

    print(f"🌐 Server ready at: {URL}")
    print(f"📱 Opening {URL} in your default browser...")
    try:
        webbrowser.open(URL)
    except Exception as e:
        print(f"Notice: Could not automatically open browser: {e}")
        print(f"Please open your browser manually and visit: {URL}")

    print("Server is active. Press Ctrl+C to stop.")
    try:
        if process:
            process.wait()
        else:
            while True:
                time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping server...")
        if process:
            process.terminate()

if __name__ == "__main__":
    main()
