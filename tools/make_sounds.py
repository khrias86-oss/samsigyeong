"""현의 떨림(카플러스-스트롱)과 울림 모드를 계산해 소리 파일을 만든다. 실행 중 전자음 합성을 피하려는 것."""
import numpy as np,subprocess,json,os
SR=32000;rng=np.random.default_rng(1442)
P=[293.66,349.23,392.0,440.0,523.25]
def ks(f,d,b=.5,dec=.996):
    n=int(SR/f);x=rng.uniform(-1,1,n);x=np.convolve(np.r_[x,x[:8]],np.ones(5)/5,'same')[:n];o=np.empty(int(SR*d))
    for i in range(len(o)):
        o[i]=x[i%n];x[i%n]=dec*((1-b)*x[i%n]+b*x[(i+1)%n])
    return o
def modes(f,d,rs):
    t=np.arange(int(SR*d))/SR;return sum(a*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*k) for i,(r,a,k) in enumerate(rs))
def room(x,w=.25):
    n=int(SR*.9);ir=rng.normal(0,1,n)*np.exp(-np.arange(n)/SR*6);ir/=np.sqrt((ir**2).sum());return np.r_[x,np.zeros(n)]+w*np.convolve(np.r_[x,np.zeros(1)],ir)[:len(x)+n]
def save(n,x,br='56k'):
    x=x/np.abs(x).max()*.7;f=int(SR*.04);x[-f:]*=np.linspace(1,0,f)
    raw=(x*32767).astype('<i2').tobytes();subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a',br,f'public/snd/{n}.m4a'],input=raw,check=True)
for i,f in enumerate(P):
    save(f'n2_{i}',room(ks(f/1,1.3,.45,.9965)))
    save(f'n1_{i}',room(modes(f,1.4,[(1,1,2.6),(2.0,.35,4),(3.01,.12,7),(4.03,.05,11)]),.35))
    save(f'n3_{i}',room(modes(f*2,1.6,[(1,1,1.8),(2.76,.3,3.2),(5.4,.12,6)]),.45))
def pad(fs,rs,seed):
    L=8;t=np.arange(SR*L)/SR;x=np.zeros_like(t)
    for j,f in enumerate(fs):
        for r,a in rs:
            q=round(f*r*L)/L;x+=a*np.sin(2*np.pi*q*t+j*1.7+r)*(1+.35*np.sin(2*np.pi*(j+1)/L*t+seed))
    return x
def savepad(n,x):
    x=x/np.abs(x).max()*.5;x=np.r_[x,x]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a','48k',f'public/snd/{n}.m4a'],input=(x*32767).astype('<i2').tobytes(),check=True)
savepad('p1',pad([146.83,220,349.23],[(1,1),(2,.25)],0));savepad('p2',pad([146.83,196,293.66],[(1,1),(2,.4),(3,.2)],1));savepad('p3',pad([293.66,440,659.25],[(1,.8),(2.01,.2)],2))
t=np.arange(int(SR*1.6))/SR;save('boom',room(np.sin(2*np.pi*(62*t+18*(1-np.exp(-t*9))/9))*np.exp(-t*3.5),.5))
