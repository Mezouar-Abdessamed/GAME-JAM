from pathlib import Path
from PIL import Image
import hashlib, json, sys
R=Path(__file__).resolve().parents[1]
errors=[]; checked=0; frame_hashes={}
def check(path, require_alpha=False):
    global checked
    p=R/path
    if not p.is_file(): errors.append(f'Missing: {path}'); return
    checked+=1
    if p.suffix.lower()=='.png':
        try:
            with Image.open(p) as im:
                im.verify()
            with Image.open(p) as im:
                if require_alpha and im.mode not in ('RGBA','LA','P'):
                    errors.append(f'No alpha channel: {path}')
                if require_alpha and 'A' in im.getbands() and im.getchannel('A').getextrema()[0] != 0:
                    errors.append(f'Frame is not transparent at any pixel: {path}')
        except Exception as e: errors.append(f'Invalid PNG {path}: {e}')

def read_json(path):
    try: return json.loads((R/path).read_text(encoding='utf-8'))
    except Exception as e: errors.append(f'Invalid JSON {path}: {e}'); return {}

animations=read_json('animations/animations.json')
for name,a in animations.items():
    local_hashes={}
    frames=a.get('frames',[])
    if len(frames)!=a.get('frameCount'): errors.append(f'Frame count mismatch: {name}')
    if len(a.get('rects',[]))!=len(frames): errors.append(f'Rect count mismatch: {name}')
    if a.get('fps',0)<=0: errors.append(f'Invalid FPS: {name}')
    for path in frames:
        check(path, require_alpha=True)
        p=R/path
        if p.exists():
            digest=hashlib.sha256(p.read_bytes()).hexdigest()
            if digest in local_hashes: errors.append(f'Duplicate frame within animation {name}: {path} == {local_hashes[digest]}')
            else: local_hashes[digest]=path
    check(a.get('spriteSheet',''))
    sheet=R/a.get('spriteSheet','')
    if sheet.exists():
        with Image.open(sheet) as im:
            if im.width < a.get('frameWidth',1) or im.height < a.get('frameHeight',1): errors.append(f'Sprite sheet too small: {name}')
for path in ['data/character.json','combat/combat_config.json','combat/abilities.json','combat/boss_encounter.json','effects/effects.json','audio/audio_manifest.json','asset_manifest.json']:
    read_json(path)
for path in R.rglob('*.png'): check(path.relative_to(R))
for path in R.rglob('*.wav'): check(path.relative_to(R))
for path in ['Browser_Runtime/animation-player.js','Browser_Runtime/audio-controller.js','Browser_Runtime/boss-ai.js','Browser_Runtime/character-controller.js','Browser_Runtime/character-loader.js','Browser_Runtime/combat-controller.js','Browser_Runtime/effects-player.js','Browser_Runtime/hitbox-system.js','game/index.html','game/game.js','preview/index.html','preview/preview.js']:
    check(path)
if errors:
    print('FAIL',*errors,sep='\n'); sys.exit(1)
print(f'PASS: {checked} files checked; {len(animations)} animation states; {sum(a["frameCount"] for a in animations.values())} frames; {len(list(R.rglob("*.wav")))} WAV files; alpha and duplicate-frame checks passed')
