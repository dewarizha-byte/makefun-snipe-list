#!/usr/bin/env python3
"""One-off helper (not part of the hand-in): capture the 4 shots.json renders
with real headless Chromium over CDP. serve.ts must be running on :8123."""
import json, base64, subprocess, time, os, sys
import urllib.request
from websockets.sync.client import connect

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = os.path.expanduser("~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome")
BASE = "http://127.0.0.1:8123/"
PORT = 9333

shots = json.load(open(os.path.join(HERE, "shots.json")))

chrome = subprocess.Popen([CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
    "--hide-scrollbars", "--force-device-scale-factor=1",
    f"--remote-debugging-port={PORT}", "--user-data-dir=/tmp/cdp-profile", "about:blank"],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def jlist(path):
    with urllib.request.urlopen(path) as r:
        return json.loads(r.read())

# Extra scripted interactions per shot: set filters so shot 3 shows them applied.
ACTIONS = {
    "3-filtered.jpg": """
        const q = (s) => document.getElementById(s);
        q('f-verdict').value = 'true_low';
        q('f-verdict').dispatchEvent(new Event('change'));
        q('f-pct').value = 50;
        q('f-pct').dispatchEvent(new Event('input'));
    """,
}

ws_url = None
for _ in range(40):
    try:
        targets = jlist(f"http://127.0.0.1:{PORT}/json/list")
        ws_url = next(t["webSocketDebuggerUrl"] for t in targets if t["type"] == "page")
        break
    except Exception:
        time.sleep(0.25)
if not ws_url:
    print("chrome did not start"); sys.exit(1)

i = 0
pending = {}
events = []

with connect(ws_url, max_size=50 * 1024 * 1024) as ws:
    def cdp(method, params=None):
        global i
        i += 1
        ws.send(json.dumps({"id": i, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(ws.recv(timeout=30))
            if msg.get("id") == i:
                return msg
            events.append(msg)
    for s in shots:
        w, h = s["viewport"]["width"], s["viewport"]["height"]
        cdp("Emulation.setDeviceMetricsOverride",
            {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": w < 500})
        cdp("Page.navigate", {"url": BASE + s["path"]})
        time.sleep(1.0)
        if s["file"] in ACTIONS:
            cdp("Runtime.evaluate", {"expression": ACTIONS[s["file"]]})
            time.sleep(0.4)
        # scroll to top for a consistent cover framing
        cdp("Runtime.evaluate", {"expression": "window.scrollTo(0,0)"})
        time.sleep(0.2)
        shot = cdp("Page.captureScreenshot", {"format": "jpeg", "quality": 85})
        buf = base64.b64decode(shot["result"]["data"])
        out = os.path.join(HERE, "screenshots", s["file"])
        open(out, "wb").write(buf)
        print("saved", s["file"], f"{len(buf)//1024} KiB")

chrome.kill()
