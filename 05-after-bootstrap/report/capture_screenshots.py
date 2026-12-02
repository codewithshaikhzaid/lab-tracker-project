import os
import subprocess
import time

base_dir = r"C:\Users\LENOVO\wadproject"
shots_dir = os.path.join(base_dir, "05-after-bootstrap", "report", "screenshots")
os.makedirs(shots_dir, exist_ok=True)

chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
pages = ["index.html", "maintenance.html", "about.html", "login.html", "signup.html"]

for page in pages:
    name = page.replace(".html", "")
    
    before_url = f"file:///{base_dir}/04-before-bootstrap/{page}"
    before_out = os.path.join(shots_dir, f"before_{name}.png")
    cmd_before = [
        chrome,
        "--headless=new",
        f"--screenshot={before_out}",
        "--window-size=1280,950",
        "--hide-scrollbars",
        before_url
    ]
    subprocess.run(cmd_before, check=True)
    print(f"Captured: before_{name}.png")

    after_url = f"file:///{base_dir}/05-after-bootstrap/{page}"
    after_out = os.path.join(shots_dir, f"after_{name}.png")
    cmd_after = [
        chrome,
        "--headless=new",
        f"--screenshot={after_out}",
        "--window-size=1280,950",
        "--hide-scrollbars",
        after_url
    ]
    subprocess.run(cmd_after, check=True)
    print(f"Captured: after_{name}.png")

print("All screenshots generated successfully!")
