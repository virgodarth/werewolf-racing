# Simulation of first-crossing times under A-36, for SB-WI-20261204-01-v3 §12 item 1.
# Run 2026-12-07 with Python 3 stdlib, random.seed(1): python3 sim-first-crossing.py
# Reading of A-36: 60 Hz steps, track 1.0, base speed crosses in 20 s; initial speed and each target
# (redrawn every 30 steps) uniform in 0.75-1.25 x base; speed moves toward target by at most 0.02 x base per step.
# Output of that run (runners, races, share with a first crossing by 16/18/20/22/24 s, median, 90th and 99th percentile):
# 1 1500 P<=16 0.0 P<=18 0.0 P<=20 0.524 P<=22 1.0 P<=24 1.0 med 19.98 q90 20.58 q99 21.05
# 2 1500 P<=16 0.0 P<=18 0.0 P<=20 0.739 P<=22 1.0 P<=24 1.0 med 19.75 q90 20.23 q99 20.6
# 8 800 P<=16 0.0 P<=18 0.0 P<=20 0.993 P<=22 1.0 P<=24 1.0 med 19.38 q90 19.68 q99 19.97
# 50 200 P<=16 0.0 P<=18 0.0 P<=20 1.0 P<=22 1.0 P<=24 1.0 med 19.02 q90 19.23 q99 19.35
# 200 80 P<=16 0.0 P<=18 0.0 P<=20 1.0 P<=22 1.0 P<=24 1.0 med 18.83 q90 18.98 q99 19.07
# Exact chi-square limits at p 0.01 were checked the same day with chi2-quantiles in this file: df 7 18.475, df 199 248.329, df 37,636 38,277.191.
import random, math
random.seed(1)
def first(N):
    base=1/1200; sp=[random.uniform(.75,1.25)*base for _ in range(N)]; tg=sp[:]; pos=[0.0]*N
    for s in range(1,2401):
        if s>1 and (s-1)%30==0: tg=[random.uniform(.75,1.25)*base for _ in range(N)]
        best=False
        for i in range(N):
            d=max(-.02*base,min(.02*base,tg[i]-sp[i])); sp[i]+=d; pos[i]+=sp[i]
            if pos[i]>=1: best=True
        if best: return s/60
    return 99
for N,R in ((1,1500),(2,1500),(8,800),(50,200),(200,80)):
    f=sorted(first(N) for _ in range(R))
    q=lambda p:f[int(p*(R-1))]
    p=lambda c:sum(x<=c for x in f)/R
    print(N,R,'P<=16',p(16),'P<=18',round(p(18),3),'P<=20',round(p(20),3),'P<=22',round(p(22),3),'P<=24',round(p(24),3),'med',round(q(.5),2),'q90',round(q(.9),2),'q99',round(q(.99),2))

def chi2_quantiles():
    """Exact chi-square quantiles by the regularized incomplete gamma function and bisection."""
    def lowreg(a,x):
        # regularized lower gamma P(a,x)
        if x<a+1:
            s=t=1/a; n=a
            while True:
                n+=1; t*=x/n; s+=t
                if t<s*1e-17: break
            return s*math.exp(-x+a*math.log(x)-math.lgamma(a))
        # continued fraction for Q
        b=x+1-a; c=1e300; d=1/b; h=d; i=1
        while True:
            an=-i*(i-a); b+=2; d=an*d+b; d=1/d if d!=0 else 1e300; c=b+an/c; dl=d*c; h*=dl; i+=1
            if abs(dl-1)<1e-16: break
        return 1-math.exp(-x+a*math.log(x)-math.lgamma(a))*h
    def q(p,k):
        lo,hi=0,k*3+100
        for _ in range(200):
            m=(lo+hi)/2
            if lowreg(k/2,m/2)<p: lo=m
            else: hi=m
        return m
    for k in (7,199,37636):
        print(k, round(q(0.99,k),3))
    print('scaled', round(q(0.99,37636)*195/194,2))


# Second run, 2026-12-07, random.seed(2), for AC-FE-19 (same first() model as above):
#   10,000 one-runner races: first crossing min 18.35 s, max 22.23 s; 1 race above 22 s, 6 above 21.5 s.
#   300 races of 200 runners: first crossing min 18.32 s, max 19.17 s; none at or before 18 s, 17 at or before 18.5 s.
def second_run():
    random.seed(2)
    f1 = [first(1) for _ in range(10000)]
    print('1 runner: min', min(f1), 'max', max(f1), '>22', sum(x > 22 for x in f1))
    f2 = [first(200) for _ in range(300)]
    print('200 runners: min', min(f2), 'max', max(f2), '<=18', sum(x <= 18 for x in f2))
