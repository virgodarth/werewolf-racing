import json,os
from cut2 import *
from PIL import Image
# matte: outline pixels are ink over the sheet's dark background, so the rim gets ink colour and soft alpha (no dark-blue halo)
def rgba(a,b,f):
    s=4; F=cv2.resize(f.astype(np.float32),None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)
    F=(cv2.GaussianBlur(F,(0,0),2.6)>.5).astype(np.float32)          # round off the pixel steps
    al=cv2.resize(F,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_AREA)
    core=nd.binary_erosion(f,iterations=1)
    idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True)
    c=a.copy(); rim=~core; near=a[idx[0],idx[1]]
    c[rim]=np.minimum(a[rim],near[rim]*.75+6)
    # the figure's rim is ink everywhere but on the crystal: a warm charcoal, never the sheet's dark blue
    edge=~nd.binary_erosion(f,iterations=2); lit=(a[...,2]>110)&(a[...,2]-a[...,1]>30); e=edge&~nd.binary_dilation(lit,iterations=1)
    c[e]=np.minimum(c[e],[27,20,24])
    return np.dstack([c.clip(0,255),al*255])
def resize_pm(im,size):
    p=im.astype(np.float32).copy(); al=p[...,3:]/255; p[...,:3]*=al
    p=cv2.resize(p,size,interpolation=cv2.INTER_AREA if size[0]<im.shape[1] else cv2.INTER_CUBIC)
    p[...,:3]=np.where(p[...,3:]>.5,p[...,:3]/np.maximum(p[...,3:]/255,1e-3),0); return p.clip(0,255).astype(np.uint8)
