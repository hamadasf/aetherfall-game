# MARLOW, master of mirrors: his five lines and the glass of his skills. marlow.py <folder of mp3> <Assets/Snd>
import sys,subprocess,wave,numpy as np
S,D=sys.argv[1:3]
def rd(f,r,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{S}/{f}.mp3','-ac','1','-af',f'{af},aresample={r}','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def wr(n,x,r): s=wave.open(f'{D}/yazan_{n}.wav','wb');s.setnchannels(1);s.setsampwidth(2);s.setframerate(r);s.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());s.close();print(n,round(len(x)/r,2),'peak',round(abs(x).max(),2))
def trim(x,r,lo,tail): h=r//200;e=np.sqrt(np.convolve(x**2,np.ones(h)/h,'same'));on=np.where(e>e.max()*lo)[0];x=x[max(0,on[0]-h):min(len(x),on[-1]+int(tail*r))].copy();t=min(len(x),int(.12*r));x[-t:]*=np.linspace(1,0,t);return x
R=24000;x=rd('v',R,'highpass=f=70,acompressor=threshold=-20dB:ratio=3.2:attack=4:release=90:makeup=2');cut=[0,3.02,4.42,7.9,11.12,len(x)/R]
for j in range(5):
    y=trim(x[int(cut[j]*R):int(cut[j+1]*R)],R,.05,.08);o=np.zeros(len(y)+int(.3*R));o[:len(y)]+=y
    for dl,am in((.043,1),(.081,.75),(.137,.5),(.21,.32)):d=int(dl*R);o[d:d+len(y)]+=y*.1*am
    rms=np.sqrt(np.mean(np.sort(np.abs(o))[-len(o)//3:]**2));o=np.tanh(o/rms*(.34 if j in(1,2) else .29));wr(f'v{j+1}',o*.96/max(.96,abs(o).max()),R)
R=44100
for n,lo,tl,g in(('a',.06,.12,.7),('1',.03,.2,.8),('2',.08,.25,.8),('3',.05,.3,.85),('b',.04,.3,.95)):
    y=trim(rd(n,R),R,lo,tl);k=np.sort(np.abs(y))[-len(y)//200];wr(n,np.tanh(y/k*g*1.1)*.95,R)
