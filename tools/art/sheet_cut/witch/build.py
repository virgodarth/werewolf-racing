"""The witch's five files (Brief version 3, §7) from her own sheets. Usage: build.py, in the folder of run8.npz."""
import sys
from pathlib import Path
from rig import *
sys.path.insert(0,str(Path(__file__).parents[1]))
import files
from sheet import body_box
def glowover(c,g,k=.9):                   # her crystal's painted light over the figure
    c=c.astype(np.float32); al=g[...,3:]/255*k; o=np.zeros_like(c); ca=c[...,3:]/255
    A=np.maximum(ca,al); o[...,:3]=np.where(A>0,(c[...,:3]*ca+g[...,:3]*al*(1-ca*.6))/np.maximum(A,1e-3),0); o[...,3:]=A*255
    return np.ascontiguousarray(o.clip(0,255).astype(np.uint8))
def views(s):
    im,gl=layers(s); out=[]
    for d in DIRS:
        e='SE' if d=='SW' else d          # the sheets draw SW facing right like SE, so SW is SE mirrored
        f=cell(solo(im,e),1); up=body_box(f[...,3])[3]-FEET     # every view's feet on the same line
        c=np.roll(glowover(f,cell(glowof(s,gl,e),1)),-up,0); out.append(np.ascontiguousarray(c[:,::-1]) if d=='SW' else c)
    return out
z=np.load('run8.npz')
data=files.pack(views('idle'),[glowover(c,g) for c,g in zip(z['f'],z['g'])],views('victory'),(35,39,50))
import cut_role,hashlib
raw=b''.join(open(f'{IMG}{n}.webp','rb').read() for n in('idle','run','victory'))
sys.exit(cut_role.report('V018','skirt',{'file':'reference/witch/idle, run and victory.webp','size':[1344,756],'sha256':hashlib.sha256(raw).hexdigest(),'background':[35,39,50]},data,
    ['cut with outlines traced by hand (sheet_cut/witch)','SW is SE mirrored','victory: all six views from her own sheet']))
