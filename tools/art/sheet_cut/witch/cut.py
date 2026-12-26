import cv2,numpy as np,sys
from scipy import ndimage as nd
import os
IMG=os.environ['SHEETS_DIR']+'/'            # idle.webp, run.webp, cast.webp, victory.webp: 1344 x 756
SHEETS={'idle':'idle','run':'run','cast':'cast','victory':'victory'}
DIRS=['SE','SW','W','NW','NE','E']
CX=[153,363,569,775,981,1190]
def load(s): return cv2.imread(f'{IMG}{SHEETS[s]}.webp').astype(np.float32)[:,:,::-1]
def bg_fit(a):
    h,w,_=a.shape; y,x=np.mgrid[0:h,0:w]; x=x/w-.5; y=y/h-.5
    m=np.zeros((h,w),bool); m[195:222,40:1300]=1; m[640:648,30:1300]=1; m[230:640,28:36]=1;m[230:640,1303:1310]=1
    T=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1)
    out=np.empty_like(a)
    for c in range(3):
        k=m&(a.max(2)<75); co=np.linalg.lstsq(T[k],a[...,c][k],rcond=None)[0]; out[...,c]=T@co
    return out
def masks(s):
    a=load(s); b=bg_fit(a); h,w,_=a.shape
    lum=a@np.array([.3,.59,.11],np.float32); g=cv2.GaussianBlur(lum,(0,0),.8)
    grad=np.hypot(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1))/8
    dist=np.abs(a-b).max(2)
    # background: the smooth area reached from outside; ink outlines stop it. Glow is smooth, so it goes too.
    d2=a-b; glow=(d2[...,0]>2)&(d2[...,2]>2)&(d2[...,2]>=d2[...,1])&(grad<5)&(lum>25)
    ok=((dist<13)&(grad<4.5)&(lum>24))|glow
    seed=np.zeros((h,w),bool); seed[200:225]=1; seed[643:648]=1
    ok[:200]=0; ok[648:]=0; 
    lab,_=nd.label(ok); ids=np.unique(lab[seed&ok]); outside=np.isin(lab,ids[ids>0])
    return a,b,lum,grad,dist,ok,lab,outside
