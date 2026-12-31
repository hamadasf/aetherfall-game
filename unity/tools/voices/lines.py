"""cuts each hero's recording (ElevenLabs v4) into his five lines by the timings that came with it, gives each voice its body, and writes <hero>_v1..5
1 when he is chosen, 2 with a skill, 3 with the great skill, 4 after a kill, 5 when he falls.   lines.py <folder of mp3> <folder of timings> <Assets/Snd>"""
import sys,glob,json,subprocess,wave,os
import numpy as np
ID=dict(dahham='huph8S5vqL',aylin='EboEvOauuO',thane='1lE1b2ur4r',orrin='LwHL1Y8swO',nyra='P3sP7Q142C',borgan='rgur5Btxtc',zafir='ov0oe30829',cela='rgur58hxtc',sidra='huph8n9vqL',sarmad='bxvbQXn5Y2',yazan='DoGD06Jpcl',nawara='tCMtBY1mZJ',layal='WDiWG9QcXe',kairn='p8zpTAvehw',orun='IfVIX0MtvE',ziren='huph8DAvqL',liora='nVNn2NwYQD',lotara='WDiWG3bcXe',aldren='4Rl4JSM9Aa',neris='tCMtBeUmZJ')
# pitch, hall, and what else the throat is made of
FX=dict(dahham=(.93,.10,''),borgan=(.9,.10,''),orun=(.93,.16,'helm'),orrin=(1.04,.08,'brass'),kairn=(.96,.13,'helm'),aldren=(.98,.14,''),sarmad=(.97,.15,''),nyra=(1,.16,''),nawara=(1.06,.07,''),sidra=(1,.12,''))
R=24000
def load(f,p):
    a=f'asetrate={int(44100*p)},aresample=44100,atempo={1/p:.4f},' if p!=1 else ''
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-af',f'aresample=44100,{a}highpass=f=70,acompressor=threshold=-20dB:ratio=3.2:attack=4:release=90:makeup=2,aresample={R}','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
T={json.load(open(f))['identifier']:json.load(open(f)) for f in glob.glob(sys.argv[2]+'/*.txt') if open(f).read(14)=='{"identifier":'}
tot=0
for n,i in ID.items():
    p,hall,kind=FX.get(n,(1,.09,''));x=load(f'{sys.argv[1]}/{n}.mp3',p);h=R//100;e=np.sqrt(np.convolve(x**2,np.ones(h*3)/(h*3),'same')[::h]+1e-12);w=T[i]['words'];cut=[0]
    for k,q in enumerate(w):
        if q['text']=='pause':
            a,b=int(w[k-1]['startSeconds']*100)-8,int(w[k+1]['endSeconds']*100)+8;cut.append((a+int(np.argmin(np.convolve(e[a:b],np.ones(7),'same'))))/100)
    cut.append(len(x)/R);assert len(cut)==6,(n,cut);D=[]
    for j in range(5):
        y=x[int(cut[j]*R):int(cut[j+1]*R)].copy();E=e[int(cut[j]*100):int(cut[j+1]*100)];on=np.where(E>max(E.max()*.05,.004))[0];a,b=max(0,on[0]-4),on[-1]+9;y=y[a*h:b*h]
        y[:h]*=np.linspace(0,1,h);t=min(len(y),h*10);y[-t:]*=np.linspace(1,0,t)
        if kind=='brass':  # a voice out of a copper chest
            k=np.arange(len(y))/R;y=y*.72+.4*y*np.sin(2*np.pi*62*k);d=int(.0065*R);z=y.copy()
            for _ in range(4): z=np.concatenate([np.zeros(d),z[:-d]])*.55;y=y+z*.6
        if kind=='helm':
            d=int(.0042*R);z=np.concatenate([np.zeros(d),y[:-d]]);y=y+z*.45
        o=np.zeros(len(y)+int(.3*R));o[:len(y)]+=y
        for dl,am in((.043,1),(.081,.75),(.137,.5),(.21,.32)): d=int(dl*R);o[d:d+len(y)]+=y*hall*am
        rms=np.sqrt(np.mean(np.sort(np.abs(o))[-len(o)//3:]**2));o=np.tanh(o/rms*(.34 if j in(1,2) else .29));o*=.96/max(.96,abs(o).max());s=wave.open(f'{sys.argv[3]}/{n}_v{j+1}.wav','wb');s.setnchannels(1);s.setsampwidth(2);s.setframerate(R);s.writeframes((o*32767).astype('<i2').tobytes());s.close();D.append(round(len(o)/R,2));tot+=len(o)/R
    print(n,D)
print(round(tot),'s')
