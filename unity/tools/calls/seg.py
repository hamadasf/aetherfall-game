"""cuts the owner's recording of the announcer (Dana, ElevenLabs) into the eighteen calls"""
import sys; sys.path.insert(0,'/home/claude/w/snd2')
from a import load
import numpy as np,wave
x=load('dana/d.mp3'); h=441; e=np.sqrt(np.convolve(x**2,np.ones(h*2)/(h*2),'same')[::h]+1e-12); t=e>max(e.max()*.03,.004); S=[];s=None;g=0
for i,v in enumerate(t):
    if v:
        if s is None:s=i
        g=0
    elif s is not None:
        g+=1
        if g>25:S.append((s*.01,(i-g)*.01));s=None
if s is not None:S.append((s*.01,len(t)*.01))
S=[q for q in S if q[1]-q[0]>.2]; print(len(x)/44100,len(S),[(round(a,2),round(b-a,2)) for a,b in S])
N=['0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','dead','ally']
if len(S)==18:
    for n,(a,b) in zip(N,S):
        y=x[max(0,int((a-.03)*44100)):int((b+.14)*44100)].copy(); y[-3000:]*=np.linspace(1,0,3000); 
        d=np.zeros(len(y)+16000); d[:len(y)]+=y
        for dl,am in ((2300,.13),(4100,.09),(7300,.05)): d[dl:dl+len(y)]+=y*am   # a hall around him
        d=np.tanh(d/abs(d).max()*1.5)/np.tanh(1.5)*.95; w=wave.open(f'/home/claude/uwt/unity/Assets/Snd/kv_{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(44100);w.writeframes((d*32767).astype('<i2').tobytes());w.close()
