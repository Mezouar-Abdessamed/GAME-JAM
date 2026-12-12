"""Draw Anaghim's movement with the shared map gait and original face artwork."""
import json
import math
import runpy
import struct
import zlib
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FROSTBOUND = ROOT.parents[1] / "abdesamed_repaired_v1.3/abdesamed/tools/draw-walk-run.py"
SIZE = 128
SIGNATURE = bytes.fromhex("89504e470d0a1a0a")


def read_rgba(path):
    image = path.read_bytes()
    assert image[:8] == SIGNATURE
    assert struct.unpack(">IIBBBBB", image[16:29]) == (SIZE, SIZE, 8, 6, 0, 0, 0)
    cursor = 8
    chunks = []
    while cursor < len(image):
        length = struct.unpack_from(">I", image, cursor)[0]
        if image[cursor+4:cursor+8] == b"IDAT":
            chunks.append(image[cursor+8:cursor+8+length])
        cursor += length + 12
    scanlines = zlib.decompress(b"".join(chunks))
    stride = SIZE * 4
    previous = bytearray(stride)
    rows = []
    for y in range(SIZE):
        offset = y * (stride + 1)
        mode = scanlines[offset]
        row = bytearray(scanlines[offset+1:offset+stride+1])
        if mode:
            for x, component in enumerate(row):
                left = row[x-4] if x >= 4 else 0
                above = previous[x]
                diagonal = previous[x-4] if x >= 4 else 0
                if mode == 4:
                    estimate = left + above - diagonal
                    prediction = min((left, above, diagonal), key=lambda sample: abs(estimate - sample))
                else:
                    prediction = (0, left, above, (left + above)//2)[mode]
                row[x] = (component + prediction) & 255
        previous = row
        rows.append(row)
    return rows


def write_rgba(path, rows):
    def chunk(tag, payload):
        return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", zlib.crc32(tag + payload))

    path.parent.mkdir(parents=True, exist_ok=True)
    scanlines = b"".join(bytes(1) + row for row in rows)
    path.write_bytes(SIGNATURE + chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(scanlines, 9)) + chunk(b"IEND", b""))


INK, SHADOW, VIOLET, PURPLE, LILAC = "160e26","2f1c50","583287","8051bf","a97ce2"
GOLD, SKIN = "dca460","eeb99d"


def blend(row, x, rgba, strength=1):
    if not 0 <= x < SIZE or rgba[3] == 0:
        return
    start = x * 4
    bg = row[start:start+4]
    opacity = strength * rgba[3] / 255
    back = bg[3] / 255 * (1 - opacity)
    coverage = opacity + back
    row[start:start+4] = bytes(
        [round((source*opacity + dest*back) / coverage) for source, dest in zip(rgba[:3], bg[:3])]
        + [round(coverage*255)]
    )


def violet(pixel):
    r, g, b, a = pixel
    return a > 100 and r >= 29 and b > r + 10 and r > g + 5


def crown_position(rows):
    top = next(y for y, row in enumerate(rows) if max(row[3::4]) > 96)
    crown = [x for row in rows[top:top+13] for x in range(SIZE) if row[x*4+3] > 96]
    return (min(crown)+max(crown))//2, top


def paint_costume(canvas, outfit, pose, facing):
    waist_x, waist_y, hem_x, hem_y, lean_y = pose
    source_x, source_top = crown_position(outfit)
    source_waist = 73
    skirt_columns = []
    for row in outfit[source_waist:]:
        skirt_columns.append([x for x in range(SIZE) if violet(row[x*4:x*4+4])])
    source_hem = source_waist + max(i for i, columns in enumerate(skirt_columns) if len(columns) >= 12)
    waist_columns = [
        x for row in outfit[source_waist:source_waist+8] for x in range(SIZE)
        if violet(row[x*4:x*4+4]) and abs(x-source_x) < 16
    ]
    original_waist = round(sum(waist_columns)/len(waist_columns)) if waist_columns else source_x

    # Keep the woven folds, bright hem and outline pixels from the original dress.
    # Only its waist, hem, and drape follow the rig.
    for y in range(max(0, waist_y), min(SIZE, hem_y+1)):
        t = (y-waist_y)/max(1, hem_y-waist_y)
        original_y = round(source_waist+t*(source_hem-source_waist))
        source_row = outfit[original_y]
        columns = skirt_columns[original_y-source_waist]
        if not columns:
            continue
        left, right = columns[0], columns[-1]
        drift = round(waist_x-original_waist + (hem_x-waist_x)*t)
        for x in range(max(0,left-2), min(SIZE,right+3)):
            pixel = source_row[x*4:x*4+4]
            r,g,b,_ = pixel
            # Ignore hands baked into the reference near the waist. Hands
            # are drawn by the moving arms rather than as part of the skirt.
            if original_y < 90 and r > 72 and r > b + 14 and g > b + 4:
                continue
            blend(canvas[y],x+drift,pixel)
    # Retain the embroidered bodice and belt on views that expose the front.
    if facing >= 0:
        for y in range(max(0,lean_y+30), min(SIZE,waist_y+2)):
            t = (y-lean_y-30)/max(1,waist_y+2-lean_y-30)
            sy = round(source_top+34+t*(source_waist-source_top-34))
            sy = max(0,min(source_waist,sy))
            row = outfit[sy]
            for sx in range(max(0,original_waist-11),min(SIZE,original_waist+12)):
                rgba = row[sx*4:sx*4+4]
                tx = sx+waist_x-original_waist
                if 0<=tx<SIZE and canvas[y][tx*4+3] and rgba[3]:
                    red,green,blue,_=rgba
                    if violet(rgba) or (red>green>blue and red>80 and red-green<70):
                        blend(canvas[y],tx,rgba)


def paint_hair(canvas, outfit, target_center, target_top, trail, rear):
    source_center, source_top = crown_position(outfit)
    for sy in range(source_top+14, min(SIZE,source_top+79)):
        sy_progress = (sy-source_top)/79
        ty = target_top+sy-source_top
        if not 0 <= ty < SIZE:
            continue
        for sx in range(SIZE):
            rgba = outfit[sy][sx*4:sx*4+4]
            r,g,b,a = rgba
            if not (a > 40 and r < 58 and g < 51 and b < 77 and not violet(rgba)):
                continue
            tx = sx + target_center-source_center + round(trail*sy_progress)
            if not 0 <= tx < SIZE:
                continue
            # Behind the sleeves from the front; over the back of the bodice when away.
            if rear or not canvas[ty][tx*4+3]:
                strength = min(1,(source_top+79-sy)/8)
                blend(canvas[ty],tx,rgba,strength)


def skin_sprite(shared, direction, key, running, face_rows, outfit_rows):
    paint = shared["Bitmap"]()
    dx,dy = shared["DIRS"][direction]
    length = math.hypot(dx,dy)
    fx,fy = dx/length,dy/length
    rx,ry = -fy,fx
    l,r,lh,rh,bob = key
    lean = 6 if running else 2
    lag = (6 if running else 2) + abs(l-r)//7

    def project(forward, side, height):
        return 40+fx*forward+rx*side, 76+.42*(fy*forward+ry*side)-height

    def segment(a,b,width,color):
        paint.line(a,b,width+.7,INK)
        paint.line(a,b,width,color)

    def limb(side, travel, lift):
        hip=project(0,side*3.6,25+bob)
        knee=project(travel*.57+(3 if running else 1),side*4.8,13+lift*.4)
        sole=project(travel,side*5.4,lift)
        ankle=(sole[0]-fx*2,sole[1]-3)
        segment(hip,knee,2.3,SHADOW)
        segment(knee,ankle,1.9,VIOLET)
        paint.oval(sole[0],sole[1]-1,4 if dx else 3.1,2.7,INK)
        paint.oval(sole[0]-.4,sole[1]-1.5,2.9 if dx else 2,1.5,SHADOW)
        paint.oval(sole[0]+fx*.7,sole[1]-2,1.7,.7,VIOLET)

    def arm(side, travel):
        swing=-travel*(.84 if running else .57)
        shoulder=project(lean*.4,side*6.3,43+bob)
        elbow=project(swing*.45-3,side*7.7,34+bob)
        wrist=project(swing,side*8.6,29+bob+(4 if running else 0)+max(0,swing*.2))
        segment(shoulder,elbow,2.1,VIOLET)
        segment(elbow,wrist,1.7,PURPLE)
        wx,wy=wrist
        paint.oval(wx,wy+.6,2.25,2.2,INK)
        paint.oval(wx-.3,wy+.3,1.4,1.4,SKIN)
        paint.dot(wx,wy-1,GOLD)

    legs={-1:(l,lh),1:(r,rh)}
    near=1 if ry>0 else -1
    for side in sorted(legs,key=lambda s:fy*legs[s][0]+ry*s*5.4):
        limb(side,*legs[side])
    if fy>=0 or dx==0:
        arm(-near,legs[-near][0])

    # The waist and moving hem anchor the original garment artwork.
    wx,wy=project(0,0,28+bob)
    sx,sy=project(-lag*.6,0,(5 if running else 4)+bob*.6)
    px,py=project(lean*.4,0,43+bob)
    paint.polygon([(px-7,py-1),(px-4,py-4),(px+4,py-4),(px+7,py-1),
                   (wx+5,wy),(wx-5,wy)],INK)
    paint.polygon([(px-6,py-1),(px-3,py-3),(px+3,py-3),(px+6,py-1),
                   (wx+4,wy),(wx-4,wy)],VIOLET)
    paint.line((px-3,py),(wx-2,wy-1),.9,PURPLE)
    if fy>=0:
        paint.line((wx-4,wy),(wx+4,wy-1),.6,GOLD)
        paint.dot(wx+fx*2,wy-1,LILAC)
        paint.dot(px+fx*2,py+4,GOLD)
    arm(near,legs[near][0])

    # Use the original Anaghim portrait pixels at native resolution.
    top=next(y for y,row in enumerate(face_rows) if max(row[3::4])>96)
    crown=[x for row in face_rows[top:top+13] for x in range(128) if row[x*4+3]>96]
    center=(min(crown)+max(crown))//2
    hx,hy=project(lean,0,58+bob-(1 if running else 0))
    dest_x=round(hx*1.6)
    dest_top=round((hy-10)*1.6)
    rows=[]
    for y in range(SIZE):
        row=bytearray()
        for x in range(SIZE):
            i=(min(79,int(y/1.6))*80+min(79,int(x/1.6)))*4
            row.extend(paint.data[i:i+4])
        rows.append(row)
    pose=(round(wx*1.6),round((wy-2)*1.6),round(sx*1.6),round((sy+1)*1.6),dest_top)
    paint_costume(rows,outfit_rows,pose,fy)
    paint_hair(rows,outfit_rows,dest_x,dest_top,round(-fx*lag*.5),fy<0)
    for source_y in range(top, min(top+40,SIZE)):
        target_y=dest_top+source_y-top
        if not 0<=target_y<SIZE:
            continue
        fade=min(1,(top+40-source_y)/9)
        for source_x in range(max(0,center-27),min(SIZE,center+28)):
            target_x=dest_x+source_x-center
            if not 0<=target_x<SIZE:
                continue
            rgba=face_rows[source_y][source_x*4:source_x*4+4]
            if rgba[3]==0:
                continue
            offset=target_x*4
            back=rows[target_y][offset:offset+4]
            opacity=fade*rgba[3]/255
            coverage=opacity+(back[3]/255)*(1-opacity)
            if coverage:
                rows[target_y][offset:offset+4]=bytes(
                    [round((c*opacity+b*(back[3]/255)*(1-opacity))/coverage)
                     for c,b in zip(rgba[:3],back[:3])] + [round(coverage*255)]
                )
    return rows


def main():
    shared = runpy.run_path(str(FROSTBOUND))
    source = json.loads((ROOT/"sprites.json").read_text(encoding="utf-8"))
    manifest = {name: source[name] for name in ("character", "frameWidth", "frameHeight", "directions")}
    manifest["animations"] = {}
    for action in ("idle", "walk", "run"):
        keys = [(0,0,0,0,0)] if action=="idle" else shared[action.upper()]
        clip_config = {}
        manifest["animations"][action] = clip_config
        for direction in manifest["directions"]:
            face = read_rgba(ROOT/source["animations"]["idle"][direction]["frames"][0])
            outfit = read_rgba(ROOT/source["animations"]["walk"][direction]["frames"][3])
            frames = []
            for phase, key in enumerate(keys):
                path = Path("frames/map-gait") / action / direction / f"frame_{phase:02}.png"
                rgba = skin_sprite(shared, direction, key, action=="run", face, outfit)
                write_rgba(ROOT/path, rgba)
                frames.append(path.as_posix())
            sample_counts = Counter((ROOT/frame).read_bytes() for frame in frames)
            assert len(sample_counts) == len(keys), (action, direction)
            clip_config[direction] = {"frames":frames, "loop":True,
                                      "frameDuration":{"idle":165,"walk":90,"run":65}[action]}
    (ROOT/"map-gait.json").write_text(json.dumps(manifest,indent=2)+chr(10),encoding="utf-8")


if __name__ == "__main__":
    main()
