import sys
from rig import *
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
def save(name,arr):
    im=Image.fromarray(arr,'RGBA'); arr[arr[...,3]==0]=0; im=Image.fromarray(arr,'RGBA')
    im.save(f'{OUT}/{name}.webp',lossless=True,quality=100,method=6,exact=False); ll=os.path.getsize(f'{OUT}/{name}.webp')
    im.save('q.webp',quality=95,alpha_quality=100,method=6); q=os.path.getsize('q.webp')
    if q<ll*.8: os.replace('q.webp',f'{OUT}/{name}.webp')
    return min(q,ll) if q<ll*.8 else ll,ll
trim=lambda c:(lambda ys,xs:[int(xs.min()),int(ys.min()),int(xs.max()-xs.min()+1),int(ys.max()-ys.min()+1)] if len(ys) else None)(*np.where(c[...,3]>8))
man={'role':'V018','cell':[CELL,CELL],'pivot':[128,FEET],'pivotNote':'centre of the stone tile, on the ground line of the near boot','order':DIRS,'strips':{}}
for s in SHEETS:
    im,gl=layers(s); cs=[];gs=[];src=[]
    for d in DIRS:
        e,mir=d,False
        if s=='cast' and d in('SE','SW'): e={'SE':'SW','SW':'SE'}[d]      # the sheet's two labels are the wrong way round
        elif d=='SW': e,mir='SE',True                                    # the sheet's SW faces right like SE
        c=cell(solo(im,e),1); g=cell(glowof(s,gl,e),1)
        if mir: c,g=c[:,::-1],g[:,::-1]
        cs.append(c);gs.append(g);src.append(e+(' mirrored' if mir else ''))
    a=np.hstack(cs).copy(); b=np.hstack(gs).copy()
    print(s,a.shape,save(s,a)); r={'file':f'{s}.webp','frames':[{'dir':d,'from':x,'trim':trim(c)} for d,x,c in zip(DIRS,src,cs)]}
    if b[...,3].max()>8: print('  glow',save(s+'-glow',b)); r['glow']=f'{s}-glow.webp'
    man['strips'][s]=r
z=np.load('run8.npz'); f,g=z['f'],z['g']
print('run-cycle',save('run-cycle',np.hstack(f).copy()),save('run-cycle-glow',np.hstack(g).copy()))
man['strips']['run-cycle']={'file':'run-cycle.webp','glow':'run-cycle-glow.webp','dir':'E','frameMs':80,'frames':[{'trim':trim(c)} for c in f]}
json.dump(man,open(f'{OUT}/atlas.json','w'),indent=1)
def glowover(c,g,k):                      # additive light over the figure
    c=c.astype(np.float32); al=g[...,3:]/255*k; o=np.zeros_like(c); ca=c[...,3:]/255
    A=np.maximum(ca,al); o[...,:3]=np.where(A>0,(c[...,:3]*ca+g[...,:3]*al*(1-ca*.6))/np.maximum(A,1e-3),0); o[...,3:]=A*255; return o.clip(0,255).astype(np.uint8)
fr=[Image.fromarray(glowover(c,x,.8+.2*math.sin(i*math.pi/2)),'RGBA') for i,(c,x) in enumerate(zip(f,g))]
fr[0].save(f'{OUT}/preview-run.webp',save_all=True,append_images=fr[1:],duration=80,loop=0,quality=90,method=6)
# halo check: soft edge pixels must not carry the sheet's dark blue
for s in list(SHEETS)+['run-cycle']:
    a=np.asarray(Image.open(f'{OUT}/{s}.webp').convert('RGBA')).astype(int); e=(a[...,3]>10)&(a[...,3]<245)
    p=a[e]; bad=((np.abs(p[:,:3]-[35,39,50]).max(1)<8)).mean(); print(s,'edge px',len(p),'mean rgb',p[:,:3].mean(0).round(),'near #232732: %.1f%%'%(bad*100))
print({x:os.path.getsize(f'{OUT}/{x}') for x in sorted(os.listdir(OUT))})
