from pathlib import Path
import json
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/"sprites.json").read_text())
required={"up","up-right","right","down-right","down","down-left","left","up-left"}
errors=[]; total=0
for action,dirs in m["animations"].items():
    if set(dirs)!=required: errors.append(f"{action}: direction coverage mismatch")
    for direction,cfg in dirs.items():
        if len(cfg["frames"]) != len(cfg.get("frameDurations", [])): errors.append(f"{action}/{direction}: timing length mismatch")
        for rel in cfg["frames"]:
            p=ROOT/rel; total+=1
            if not p.exists(): errors.append(f"missing: {rel}"); continue
            im=Image.open(p)
            if im.size!=(160,160) or im.mode!="RGBA": errors.append(f"bad image format: {rel}")
            if im.getchannel("A").getextrema()[0] == 255: errors.append(f"no transparency: {rel}")
if errors:
    print("FAILED", *errors, sep="\n- "); raise SystemExit(1)
print(f"PASS: {total} frames; all eight directions present for every action.")
