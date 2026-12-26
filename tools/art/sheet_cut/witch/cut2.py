from cut import *
# dark cloth the flood took for background
CLOTH={('idle',846),('run',844),('run',75),('run',1133),('run',583),('cast',1169),('cast',942),('cast',963),('cast',827),('cast',92),('victory',849),('victory',944),('victory',93),('victory',919)}
def cutout(s):
    a,b,lum,grad,dist,ok,lab,out=masks(s)
    h,w=lum.shape; n=lab.max(); idx=range(1,n+1)
    sz=nd.sum(np.ones_like(lab),lab,idx)
    holes=np.zeros((h,w),bool)
    for i in np.where(sz>120)[0]:
        m=lab==i+1
        if not out[m].any() and dist[m].mean()<(7 if sz[i]<200 else 11) and nd.center_of_mass(m)[0]>335:
            cy,cx=nd.center_of_mass(m)
            if (s,int(cx)) in CLOTH: continue
            holes|=m
    fig=~(out|holes); fig[:228]=0 if s!='victory' else fig[:228]; fig[:215]=0; fig[642:]=0; fig[:,:32]=0; fig[:,(1309 if s=='cast' else 1306):]=0
    r,g,bl=a[...,0],a[...,1],a[...,2]; yy,xx=np.mgrid[0:h,0:w]
    from gems import G
    zone=np.zeros((h,w),bool); gem=np.zeros((h,w),bool)
    for (sh,d),(o,gp,zp) in G.items():
        if sh!=s: continue
        f5=lambda pts:np.round((np.array(pts)/5+o)*16).astype(np.int32)
        for pts,t in((gp,gem),(zp,zone)):
            m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[f5(pts)],1,shift=4); t|=m.astype(bool)
    fig=np.where(zone,gem,fig)
    if s=='cast':
        m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array([(700,390),(730,390),(740,420),(722,442),(704,434)])],1)
        fig&=~((m>0)&(r-bl<8)&(lum>25)&(grad<6))
    glow=np.clip(a-b-4,0,255)*(zone&~gem)[...,None]
    centers=[]
    # over the stone tile the outline comes from polys.py, less any stone left on its rim
    from polys import P
    neutral=(np.abs(r-bl)<12)&(np.abs(g-(r+bl)/2)<9)&(lum>50)
    for d,cx in zip(DIRS,CX):
        q=P[s][d]; f=lambda pts:np.round((np.array(pts)/4+[cx-75,525])*16).astype(np.int32)
        m=np.zeros((h,w),np.uint8)
        hem=q['hem']; cv2.fillPoly(m,[f([(hem[0][0]-240,-40),(hem[0][0]-240,95),(hem[0][0]-8,95)]+hem+[(hem[-1][0]+8,95),(hem[-1][0]+240,95),(hem[-1][0]+240,-40)])],1,shift=4)
        for p in q['p']+([q['s']] if q.get('s') else []): cv2.fillPoly(m,[f(p)],1,shift=4)
        m=m.astype(bool); rim=m&~nd.binary_erosion(m,iterations=2)
        m&=~(rim&neutral); m=nd.binary_opening(m,iterations=1)
        reg=(np.abs(xx-cx)<103)&(yy>=533)
        fig=np.where(reg,fig&m,fig)
    near=nd.binary_dilation(zone,iterations=5); fig&=~(near&~nd.binary_opening(fig,np.ones((3,3))))
    # one figure a column: keep big pieces
    l3,k3=nd.label(fig,np.ones((3,3))); s3=nd.sum(np.ones_like(l3),l3,range(1,k3+1))
    fig=np.isin(l3,np.where(s3>(1500 if s!='cast' else 400))[0]+1)
    return a,b,fig,glow
