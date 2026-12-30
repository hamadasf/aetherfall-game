"""the calls that used to be written on the screen, spoken by the same announcer (Dana, ElevenLabs): cut into one file each"""
import sys;sys.path.insert(0,'/home/claude/w/snd2')
from a import load
import numpy as np,wave
x=load(sys.argv[1]);h=441;e=np.sqrt(np.convolve(x**2,np.ones(h*2)/(h*2),'same')[::h]+1e-12);t=e>max(e.max()*.025,.004);S=[];s=None;g=0;G=int(sys.argv[2])
for i,v in enumerate(t):
    if v:
        if s is None:s=i
        g=0
    elif s is not None:
        g+=1
        if g>G:S.append((s*.01,(i-g)*.01));s=None
if s is not None:S.append((s*.01,len(t)*.01))
S=[q for q in S if q[1]-q[0]>.2];print(len(S),[(round(a,2),round(b-a,2)) for a,b in S])
def f0(y):
    o=[]
    for i in range(0,len(y)-2048,1024):
        m=y[i:i+2048];m=m-m.mean()
        if np.abs(m).max()<.1*np.abs(y).max():continue
        c=np.correlate(m,m,'full')[2047:];k=c[90:500].argmax()+90
        if c[k]>.5*c[0]:o.append(44100/k)
    return np.median(o) if o else 0
r=lambda n:np.frombuffer(wave.open(f'/home/claude/uwt/unity/Assets/Snd/{n}.wav').readframes(10**7),'<i2').astype(float)/32768
print('new',round(f0(x)),'kv',[round(f0(r(f'kv_{k}')))for k in(0,1,2,5,'ally','dead')],'an',round(f0(r('an_tw'))))
N='an_start an_win an_lose an_tw an_tl an_dsoon an_upD an_lsoon an_upL an_dB an_dR an_lordB an_lordR an_mB an_mR an_fury an_clear an_ult'.split()
if len(S)==len(N) and 'go' in sys.argv:
    for n,(a,b) in zip(N,S):
        y=x[max(0,int((a-.03)*44100)):int((b+.14)*44100)].copy();y[-3000:]*=np.linspace(1,0,3000);d=np.zeros(len(y)+16000);d[:len(y)]+=y
        for dl,am in((2300,.13),(4100,.09),(7300,.05)):d[dl:dl+len(y)]+=y*am
        d=np.tanh(d/abs(d).max()*1.5)/np.tanh(1.5)*.95;w=wave.open(f'/home/claude/uwt/unity/Assets/Snd/{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(44100);w.writeframes((d*32767).astype('<i2').tobytes());w.close()
    print('written')
