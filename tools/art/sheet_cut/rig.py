from pack import *
import math
CELL,FEET=256,240; K=224/354.0; BASE=590.5   # sheet px -> cell px; ground line of the near boot
def col(im,d):                                 # one figure's column, 260 wide, x centre = tile centre
    cx=CX[DIRS.index(d)]; p=np.pad(im,((0,0),(140,140),(0,0))); return p[:,cx+140-130:cx+140+130]
def solo(im,d):                                # only this column's figure
    c=col(im,d).copy(); f=c[...,3]>40; l,n=nd.label(f,np.ones((3,3)))
    s=nd.sum(f,l,range(1,n+1)); big=int(np.argmax(s))+1
    keep=l==big
    for i in range(1,n+1):
        ys,xs=np.where(l==i)
        if i!=big and s[i-1]>150 and 45<xs.mean()<215: keep|=l==i
    c[...,3]*=nd.binary_dilation(keep,iterations=1); return c
def poly(pts,shape):
    m=np.zeros(shape,np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)*16).astype(np.int32)],1,shift=4); return m.astype(bool)
S=3
def up(im): return resize_pm(im,(im.shape[1]*S,im.shape[0]*S)).astype(np.float32)
def over(dst,src):
    a=src[...,3:]/255; da=dst[...,3:]/255; o=a+da*(1-a)
    dst[...,:3]=np.where(o>0,(src[...,:3]*a+dst[...,:3]*da*(1-a))/np.maximum(o,1e-4),0); dst[...,3:]=o*255
def place(part,M,shape):
    p=part.copy(); p[...,:3]*=p[...,3:]/255
    q=cv2.warpAffine(p,M.astype(np.float32),(shape[1],shape[0]),flags=cv2.INTER_LINEAR)
    q[...,:3]=np.where(q[...,3:]>.5,q[...,:3]/np.maximum(q[...,3:]/255,1e-3),0); return q.clip(0,255)
def cell(im,s=S):                              # figure canvas -> 256 cell on the shared feet line
    k=K/s; M=np.array([[k,0,128-130*s*k],[0,k,FEET-BASE*s*k]])
    small=resize_pm(im,(round(im.shape[1]*k),round(im.shape[0]*k)))
    out=np.zeros((CELL,CELL,4),np.uint8); x0=round(128-130*s*k); y0=round(FEET-BASE*s*k)
    ys=max(0,-y0); xs=max(0,-x0); hh=min(small.shape[0]-ys,CELL-max(y0,0)); ww=min(small.shape[1]-xs,CELL-max(x0,0))
    out[max(y0,0):max(y0,0)+hh,max(x0,0):max(x0,0)+ww]=small[ys:ys+hh,xs:xs+ww]; return out
def layers(s):
    a,b,f,g=cutout(s); im=rgba(a,b,f)
    al=g.max(2); G4=np.dstack([np.where(al[...,None]>0,g/np.maximum(al,1)[...,None]*255,0),np.clip(al*1.25,0,255)]); return im,G4
def glowof(s,gl,d):                            # one direction's own glow, not a neighbour's
    from gems import G
    g=gl.copy(); m=np.zeros(gl.shape[:2],np.uint8)
    if (s,d) in G: cv2.fillPoly(m,[np.round((np.array(G[s,d][2])/5+G[s,d][0])*16).astype(np.int32)],1,shift=4)
    g[...,3]*=m; return col(g,d)
if __name__=='__main__':
    im,gl=layers('run'); idl,_=layers('idle')
    ox=1190-130                                 # sheet x of the column's left edge
    body=solo(im,'E'); H,W=body.shape[:2]
    P4=lambda pts:[(x/4+1080-ox,y/4+230) for x,y in pts]
    # legs off: back boot, front leg, staff end
    legs=poly(P4([(140,1140),(183,1140),(200,1165),(262,1190),(278,1215),(300,1240),(420,1262),(490,1262),(530,1240),(600,1215),(640,1190),(660,1240),(720,1300),(700,1420),(100,1420),(100,1200)]),(H,W))
    body[...,3][legs]=0
    # the sheet draws two hands at the hip: the SE view's pouch goes over the lower one, then the real fist on top
    se=solo(im,'SE'); seox=153-130
    q=poly([((x-920)/4+40-seox,y/4+230) for x,y in [(1178,1040),(1190,975),(1208,925),(1235,918),(1315,945),(1322,965),(1290,1075),(1185,1050)]],(H,W))
    fist=body.copy(); fist[...,3]*=poly(P4([(262,870),(330,865),(338,930),(355,965),(350,1003),(325,1012),(290,1005),(268,985)]),(H,W))
    pouch=se.copy(); pouch[...,3]*=q
    dx=(1080+(300-0)/4-ox)-((1178-920)/4+40-seox); 
    over(body,place(pouch,np.array([[1,0,dx],[0,1,1.]]),(H,W))); over(body,fist)
    # one leg: the standing near boot, with a thigh under the skirt
    leg=solo(idl,'E'); from polys import IDLE
    lp=[(x/4+1190-75-ox,y/4+525) for x,y in [(236,100),(322,108)]+IDLE['E']['p'][0][2:]]
    leg[...,3]*=poly(lp,(H,W)); 
    np.savez('parts.npz',body=body,leg=leg,glow=glowof('run',gl,'E'),idle=solo(idl,'E'))
