from pathlib import Path
import json, xml.etree.ElementTree as ET
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
errors=[]
for p in ROOT.rglob("*.png"):
 try:
  im=Image.open(p); im.verify()
  im=Image.open(p)
  if ("frames" in p.parts or "portraits" in p.parts) and im.mode!="RGBA": errors.append(f"No alpha channel: {p.relative_to(ROOT)}")
 except Exception as e: errors.append(f"Bad PNG {p}: {e}")
for p in ROOT.rglob("*.svg"):
 try: ET.parse(p)
 except Exception as e: errors.append(f"Bad SVG {p}: {e}")
m=json.loads((ROOT/"animations/animations.json").read_text())
for name,a in m["animations"].items():
 for f in a["frameFiles"]:
  if not (ROOT/f).exists(): errors.append(f"Missing frame {name}: {f}")
print(f"PNG/SVG/manifest checks: {len(errors)} errors")
for e in errors: print("ERROR:",e)
raise SystemExit(bool(errors))
