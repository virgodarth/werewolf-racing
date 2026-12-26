from rig import *
z=np.load('parts.npz'); body,leg,glow=[z[k].astype(np.float32) for k in('body','leg','glow')]
H,W=body.shape[:2]; B,L,GL=up(body),up(leg),up(glow); H3,W3=H*S,W*S
ox=1060; X=lambda x,y:np.array([(x-ox)*S,y*S],float)
ANK=X(1189,551)                       # where the boot's cuff sits on the shin, standing
L1,L2=36*S,27*S                       # hip to knee, knee to cuff
HIP=X(1186,ANK[1]/S-(L1+L2)/S+4)
SKIN=(206,150,122); DARK=(24,16,18)
th=[34,24,6,-16,-30,-10,22,40]; kn=[10,24,18,8,48,88,78,38]
rot=lambda p,a:np.array([p[0]*math.cos(a)-p[1]*math.sin(a),p[0]*math.sin(a)+p[1]*math.cos(a)])
def limb(dst,p,q,w0,w1,shade):
    for grow,c in((3.2,DARK),(0,SKIN)):
        d=(q-p)/np.linalg.norm(q-p); n=np.array([-d[1],d[0]])
        pts=[p+n*(w0+grow),q+n*(w1+grow),q-n*(w1+grow),p-n*(w0+grow)]
        big=np.zeros((H3*2,W3*2),np.uint8); cv2.fillPoly(big,[np.round(np.array(pts)*2).astype(np.int32)],255)
        a=cv2.resize(big,(W3,H3),interpolation=cv2.INTER_AREA).astype(np.float32)
        src=np.zeros((H3,W3,4),np.float32); src[...,:3]=np.array(c)*shade; src[...,3]=a; over(dst,src)
def drawleg(dst,i,dy,dx,shade):
    t,k=math.radians(th[i]),math.radians(kn[i]); hip=HIP+[dx,dy]
    knee=hip+[math.sin(t)*L1,math.cos(t)*L1]; a=t-k; cuff=knee+[math.sin(a)*L2,math.cos(a)*L2]
    limb(dst,hip,knee,8*S,6.5*S,shade); limb(dst,knee,cuff,6.5*S,6*S,shade)
    c,s=math.cos(-a),math.sin(-a); R=np.array([[c,-s],[s,c]]); M=np.c_[R,cuff-R@ANK]
    p=place(L,M,(H3,W3)); p[...,:3]*=shade
    ys=np.where(p[...,3].max(1)>120)[0]; over(dst,p); return ys.max()
low=[]
for i in range(8):
    t=np.zeros((H3,W3,4),np.float32); low.append(drawleg(t,i,0,0,1))
ground=BASE*S
def sway(im,i,amp):                   # cloak tail, braids and hat tip trail behind: more the farther back
    yy,xx=np.mgrid[0:H3,0:W3].astype(np.float32); bx=(1140-ox)*S
    f=np.clip((bx-xx)/(48*S),0,1)**1.3; ph=2*math.pi*i/4
    low_=np.clip((yy-375*S)/(40*S),0,1); hat=np.clip((330*S-yy)/(30*S),0,1)
    dy=f*(low_*amp*np.sin(ph-xx/(22*S))+hat*1.6*S*np.sin(ph))
    hem=np.clip((yy-505*S)/(40*S),0,1)*(xx>bx); dxm=hem*2.0*S*np.sin(ph+.8)
    p=im.copy(); p[...,:3]*=p[...,3:]/255
    q=cv2.remap(p,xx+dxm.astype(np.float32),yy+dy.astype(np.float32),cv2.INTER_LINEAR)
    q[...,:3]=np.where(q[...,3:]>.5,q[...,:3]/np.maximum(q[...,3:]/255,1e-3),0); return q
frames=[]; glows=[]
for i in range(8):
    j=(i+4)%8; dy=ground-max(low[i],low[j]); 
    if i%4==3: dy-=4*S                # both feet off the road
    c=np.zeros((H3,W3,4),np.float32)
    drawleg(c,j,dy,7*S,.68); drawleg(c,i,dy,-3*S,1)
    b=sway(B,i,3.2*S); T=np.array([[1,0,0],[0,1,dy]],float)
    # the drawn skirt hangs at the run pose's own height
    over(c,place(b,T,(H3,W3))); frames.append(cell(c)); glows.append(cell(place(GL,T,(H3,W3))))
    print(i,round(dy/S,1),end=' | ')
np.savez('run8.npz',f=np.array(frames),g=np.array(glows))
