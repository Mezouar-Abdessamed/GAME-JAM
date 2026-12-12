"""Render the new Frostbound character and its eight-direction gait sprites."""
import json
import math
import struct
import zlib
from functools import lru_cache
from pathlib import Path

SIZE = 80
ROOT = Path(__file__).resolve().parents[1] / "new-character"
DIRS = {"down":(0,1),"down-left":(-1,1),"left":(-1,0),"up-left":(-1,-1),
        "up":(0,-1),"up-right":(1,-1),"right":(1,0),"down-right":(1,1)}
INK, DARK, CLOTH, PLUM, LIGHT = "100c18","272035","37304e","4c416a","645580"
SKIN, LIT, SHADE, GOLD = "bf7d70","e5a28c","92545d","cb9368"
WALK = [(8,-6,0,0,0),(5,-7,0,2,-1),(0,2,0,4,0),(-5,6,0,3,1),
        (-6,8,0,0,0),(-7,5,2,0,-1),(2,0,4,0,0),(6,-5,3,0,1)]
RUN = [(12,-7,0,5,0),(5,-3,0,7,-2),(-7,10,0,8,1),(-10,13,7,5,3),
       (-7,12,5,0,0),(-3,5,7,0,-2),(10,-7,8,0,1),(13,-10,5,7,3)]


class Bitmap:
    def __init__(self):
        self.data = bytearray(SIZE*SIZE*4)

    def dot(self,x,y,ink):
        x,y=round(x),round(y)
        if 0<=x<SIZE and 0<=y<SIZE:
            offset=(y*SIZE+x)*4
            self.data[offset:offset+4]=bytes.fromhex(ink+"ff")

    def oval(self,x,y,rx,ry,ink):
        for j in range(math.floor(y-ry),math.ceil(y+ry)+1):
            for i in range(math.floor(x-rx),math.ceil(x+rx)+1):
                if ((i-x)/rx)**2+((j-y)/ry)**2<=1:
                    self.dot(i,j,ink)

    def polygon(self,points,ink):
        edges=list(zip(points,points[1:]+points[:1]))
        for y in range(math.floor(min(y for x,y in points)),math.ceil(max(y for x,y in points))):
            row=y+.5
            hits=sorted(x+(row-y)*(xx-x)/(yy-y) for (x,y),(xx,yy) in edges if min(y,yy)<=row<max(y,yy))
            for start,stop in zip(hits[::2],hits[1::2]):
                for x in range(math.ceil(start-.5),math.ceil(stop-.5)):
                    self.dot(x,y,ink)

    def line(self,a,b,width,ink):
        dx,dy=b[0]-a[0],b[1]-a[1]
        steps=max(1,math.ceil(math.hypot(dx,dy)*2))
        for i in range(steps+1):
            self.oval(a[0]+dx*i/steps,a[1]+dy*i/steps,width,width,ink)

    def export(self,path,head):
        canvas=bytearray()
        for y in range(SIZE*2):
            for x in range(SIZE*2):
                offset=((y//2)*SIZE+x//2)*4
                r,g,b,a=self.data[offset:offset+4]
                if a and b>r>=g:
                    # Native-resolution shading over the existing motion shapes.
                    grain=((x*13+y*19+(x//3)*(y//5))%11)-5
                    r,g,b=(max(0,min(255,value+grain)) for value in (r,g,b))
                canvas.extend((r,g,b,a))
        paste_original_head(canvas,*head)
        rows=[bytes(1)+canvas[y*640:(y+1)*640] for y in range(160)]
        def chunk(tag,data):
            return struct.pack(">I",len(data))+tag+data+struct.pack(">I",zlib.crc32(tag+data))
        path.write_bytes(bytes.fromhex("89504e470d0a1a0a")+
                         chunk(b"IHDR",struct.pack(">IIBBBBB",160,160,8,6,0,0,0))+
                         chunk(b"IDAT",zlib.compress(b"".join(rows),9))+chunk(b"IEND",b""))



def paeth(left,above,diagonal):
    estimate=left+above-diagonal
    return min((left,above,diagonal),key=lambda value:abs(value-estimate))


@lru_cache(maxsize=8)
def original_head(direction):
    """Read the original directional head and scarf without resampling pixels."""
    path=ROOT.parent/"frames"/"idle"/direction/"00.png"
    data=path.read_bytes()
    width,height,depth,kind,*_=struct.unpack(">IIBBBBB",data[16:29])
    if (width,height,depth,kind)!=(160,160,8,6):
        raise ValueError(f"Expected a 160 x 160 RGBA portrait source: {path}")
    cursor=8
    blocks=[]
    while cursor<len(data):
        count=struct.unpack_from(">I",data,cursor)[0]
        if data[cursor+4:cursor+8]==b"IDAT":
            blocks.append(data[cursor+8:cursor+8+count])
        cursor+=count+12
    raw=zlib.decompress(b"".join(blocks))
    row_bytes=width*4
    prev=bytearray(row_bytes)
    rows=[]
    for y in range(85):
        start=y*(row_bytes+1)
        mode=raw[start]
        row=bytearray(raw[start+1:start+row_bytes+1])
        for x in range(row_bytes):
            left=row[x-4] if x>=4 else 0
            above=prev[x]
            diagonal=prev[x-4] if x>=4 else 0
            prediction=(0,left,above,(left+above)//2,paeth(left,above,diagonal))[mode]
            row[x]=(row[x]+prediction)&255
        rows.append(row)
        prev=row
    top=next(y for y,row in enumerate(rows) if any(a>96 for a in row[3::4]))
    crown=[x for y in range(top,top+19) for x in range(width) if rows[y][4*x+3]>128]
    center=(min(crown)+max(crown))//2
    return top,center,rows


def paste_original_head(canvas,direction,x,y):
    top,center,rows=original_head(direction)
    # Match the original crown to the rig head. Fade the scarf into the animated coat.
    dx=2*x-center
    dy=2*y-21-top
    for sy in range(top,82):
        dy_pixel=sy+dy
        if not 0<=dy_pixel<160:
            continue
        scarf_fade=min(1,(82-sy)/8)
        for sx in range(max(0,center-36),min(160,center+37)):
            if not 0<=sx+dx<160:
                continue
            red,green,blue,alpha=rows[sy][sx*4:sx*4+4]
            if not alpha:
                continue
            target=(dy_pixel*160+sx+dx)*4
            r,g,b,dest_alpha=canvas[target:target+4]
            opacity=(alpha/255)*(scarf_fade if dest_alpha else 1 if sy<74 else 0)
            coverage=opacity+(dest_alpha/255)*(1-opacity)
            if coverage:
                canvas[target:target+4]=bytes(
                    [round((value*opacity+back*(dest_alpha/255)*(1-opacity))/coverage)
                     for value,back in ((red,r),(green,g),(blue,b))]+[round(coverage*255)]
                )

def draw(direction, action, phase):
    paint=Bitmap()
    dx,dy=DIRS[direction]
    length=math.hypot(dx,dy)
    fx,fy=dx/length,dy/length
    rx,ry=-fy,fx
    run=action=="run"
    l,r,lh,rh,bob=(RUN if run else WALK)[phase] if action!="idle" else (0,0,0,0,0)
    lean=6 if run else 2
    lag=7 if run else 3
    if phase in (2,3,6,7):
        lag+=2

    def world(forward,side,up):
        return 40+fx*forward+rx*side, 74+.42*(fy*forward+ry*side)-up

    def limb(start,end,width,base):
        paint.line(start,end,width+1,INK)
        paint.line(start,end,width,base)
        paint.line((start[0]-.8,start[1]-.4),(end[0]-.8,end[1]-.4),.65,CLOTH)

    def leg(side,reach,lift):
        hip=world(0,side*4,25+bob)
        knee=world(reach*.57+(3 if run else 1),side*5,13+lift*.4)
        toe=world(reach,side*6,lift)
        ankle=(toe[0]-fx*2,toe[1]-3)
        limb(hip,knee,3,DARK)
        limb(knee,ankle,2,DARK)
        paint.oval(toe[0],toe[1]-1,4.6 if dx else 3.8,3,INK)
        paint.oval(toe[0],toe[1]-1.5,3.6 if dx else 2.8,1.9,DARK)
        paint.oval(toe[0]+fx-.7,toe[1]-2,2,.75,CLOTH)

    def arm(side,reach):
        swing=-reach*(.84 if run else .57)
        shoulder=world(lean*.4,side*9,42+bob)
        elbow=world(swing*.45-3,side*11,34+bob)
        wrist=world(swing,side*11,29+bob+(4 if run else 0)+max(0,swing*.2))
        limb(shoulder,elbow,3,DARK)
        limb(elbow,wrist,2.4,CLOTH)
        wx,wy=wrist
        paint.oval(wx,wy+.9,2.8,2.7,INK)
        paint.oval(wx-.3,wy+.5,1.85,1.8,SHADE)
        paint.dot(wx-.7,wy,LIT)
        paint.dot(wx,wy+1,SKIN)

    def cloak():
        x,y=world(-lag,0,14+bob*.5)
        sx,sy=world(lean*.35,0,44+bob)
        hem=[(x-13,y+3),(x-10,y),(x-9,y+9),(x-5,y+5),(x-1,y+10),
             (x+3,y+4),(x+9,y+8),(x+10,y+2),(x+14,y+4)]
        shoulders=[(sx-10,sy),(sx-5,sy-3),(sx+5,sy-3),(sx+10,sy)]
        paint.polygon(shoulders+list(reversed(hem)),INK)
        trimmed=[(tx+(1 if tx<x else -1),ty-1) for tx,ty in hem]
        paint.polygon([(sx-8,sy),(sx-4,sy-2),(sx+5,sy-2),(sx+9,sy)]+list(reversed(trimmed)),DARK)
        for i,j in enumerate((1,2,4,6,7)):
            source=(sx-7+3.4*i,sy+2+i%2)
            tip=trimmed[j]
            paint.polygon([source,(source[0]+2,source[1]-1),tip,
                           ((source[0]+tip[0])/2-2,(source[1]+tip[1])/2)],(CLOTH,PLUM,CLOTH,INK,CLOTH)[i])
        paint.line((sx-6,sy+3),(x-8,y-1),.75,PLUM)
        paint.dot(x-8,y-1,LIGHT)

    near=1 if ry>0 else -1
    reaches={-1:(l,lh),1:(r,rh)}
    if fy>=0:
        cloak()
    for side in sorted(reaches,key=lambda s:fy*reaches[s][0]+ry*s*6):
        leg(side,*reaches[side])
    if fy>=0:
        arm(-near,reaches[-near][0])

    x,y=world(lean*.4,0,43+bob)
    cx,cy=world(0,0,25+bob)
    w=9 if abs(fx)<.9 else 7
    paint.polygon([(x-w-1,y-2),(x-4,y-5),(x+4,y-5),(x+w+1,y-2),
                   (cx+8,cy+5),(cx+2,cy+7),(cx,cy+4),(cx-3,cy+7),(cx-8,cy+5)],INK)
    paint.polygon([(x-w,y-1),(x-4,y-3),(x+4,y-3),(x+w,y-1),
                   (cx+6,cy+4),(cx+2,cy+5),(cx,cy+2),(cx-3,cy+5),(cx-6,cy+4)],DARK)
    paint.polygon([(x-w+1,y),(x-1,y+3),(cx-1,cy-1),(cx-5,cy+4)],CLOTH)
    paint.polygon([(x+1,y+3),(x+w-1,y),(cx+6,cy+3),(cx+2,cy+4)],"30273f")
    if fy>=0:
        bx=cx+fx*5
        paint.line((cx-6,cy-2),(cx+6,cy-1),1.2,INK)
        paint.line((bx-2,cy-2),(bx+2,cy-2),1.2,GOLD)
        paint.dot(bx,cy-2,INK)
        paint.dot(x+fx*3-1,y+6,GOLD)
        paint.dot(x+fx*3,y+9,GOLD)
    else:
        cloak()
        if dx==0:
            arm(-near,reaches[-near][0])
    arm(near,reaches[near][0])

    x,y=map(round,world(lean,0,59+bob-(1 if run else 0)))
    # A dark shoulder wrap sits behind the original scarf at the motion extremes.
    paint.oval(x,y+11,10,4.5,INK)
    paint.oval(x,y+11,9,3.6,DARK)
    return paint,(direction,x,y)


def main():
    manifest={"name":"Abdesamed (New)","frameWidth":160,"frameHeight":160,"directions":list(DIRS),"animations":{}}
    for action,duration in (("idle",165),("walk",90),("run",65)):
        manifest["animations"][action]={}
        for direction,short in zip(DIRS,("s","sw","w","nw","n","ne","e","se")):
            folder=ROOT/"frames"/action/direction
            folder.mkdir(parents=True,exist_ok=True)
            files=[]
            for index in range(1 if action=="idle" else 8):
                path=folder/f"abdesamed_{action}_{short}_{index+1:02}.png"
                sprite,head=draw(direction,action,index)
                sprite.export(path,head)
                files.append(path.relative_to(ROOT).as_posix())
            manifest["animations"][action][direction]={"frames":files,"frameDuration":duration,"loop":True}
    (ROOT/"sprites.json").write_text(json.dumps(manifest,indent=2)+chr(10),encoding="utf-8")


if __name__=="__main__":
    main()
