# -*- coding: utf-8 -*-
"""الخطوة 17 (ستايل «القائمتان المتقابلتان»): مسرح الخلفية: طبقة خلفية (الكليب نفسه مموّه ومعتم نحو الكحلي) + طبقة أمامية بحجم 0.62 تُوضع ووجه المتحدث عند x=540، بحواف مُنعَّمة.
python3 a17_stage_bg.py <work> <src.mp4> [--src-end 3.0] [--half 6.5] [--scale 0.66] [--face-x 0.66] [--face-y 880] [--interp mci|blend]
يكتب fw/%05d.jpg للتقدّم (half*30+1 فريماً) ثم vfr/%05d.jpg بذهاب وإياب (ping-pong) = 2*half*30 فريماً، والحلقة متصلة."""
import sys, os, subprocess, numpy as np
from PIL import Image
a = sys.argv; arg = lambda k, d: type(d)(a[a.index(k)+1]) if k in a else d
WORK = os.path.abspath(a[1]); SRC = os.path.abspath(a[2]); os.chdir(WORK); os.makedirs('kit', exist_ok=True); END = arg('--src-end', 3.0); HALF = arg('--half', 6.5); SC = arg('--scale', 0.66); FX = arg('--face-x', 0.66); FY = arg('--face-y', 880.0); IP = arg('--interp', 'mci')
FW, FH = int(round(1080*SC/2)*2), int(round(1920*SC/2)*2)
X0 = int(round(540 - FX*FW)); Y0 = int(round(FY - 0.42*FH))
FL, FR, FT, FB = 220, 220, 230, 190     # تنعيم الحواف (بكسل)
def ss(v): v = np.clip(v, 0, 1); return v*v*(3-2*v)
yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
m = ss(xx/FL)*ss((FW-1-xx)/FR)*ss(yy/FT)*ss((FH-1-yy)/FB)
Image.fromarray((m*255).astype(np.uint8)).save('kit/mask.png')
n = int(round(HALF*30))+1
interp = 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1' if IP == 'mci' else 'minterpolate=fps=30:mi_mode=blend'
fc = ("[0:v]setpts=%.5f*PTS,%s,split[a][b];"
      "[a]gblur=sigma=60,eq=brightness=-0.12:saturation=0.65,drawbox=x=0:y=0:w=iw:h=ih:color=0x0B1428@0.70:t=fill[bg];"
      "[b]scale=%d:%d:flags=lanczos,eq=brightness=-0.12:contrast=0.98:saturation=0.9,drawbox=x=0:y=0:w=iw:h=ih:color=0x0B1428@0.16:t=fill,format=rgba[f];[1:v]format=gray[mk];[f][mk]alphamerge[fa];"
      "[bg][fa]overlay=%d:%d:format=auto,vignette=angle=0.55:mode=forward,format=yuvj420p[o]") % (HALF/END, interp, FW, FH, X0, Y0)
os.makedirs('fw', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-t', str(END+0.1), '-i', SRC, '-loop', '1', '-i', 'kit/mask.png', '-filter_complex', fc, '-map', '[o]', '-frames:v', str(n), '-q:v', '2', 'fw/%05d.jpg'], check=True)
assert len(os.listdir('fw')) == n, (len(os.listdir('fw')), n)
os.makedirs('vfr', exist_ok=True)
for k in range(2*(n-1)):
    p = k if k <= n-1 else 2*(n-1)-k
    d = 'vfr/%05d.jpg' % (k+1)
    if os.path.exists(d): os.remove(d)
    os.link('fw/%05d.jpg' % (p+1), d)
print('✓ vfr', len(os.listdir('vfr')), 'فريماً · الأمامية', FW, 'x', FH, 'عند', X0, Y0)
