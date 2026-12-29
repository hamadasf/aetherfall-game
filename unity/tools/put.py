# a glb for looking: the same body with the new paint
import sys,json,struct,io
from PIL import Image
a,png,out=sys.argv[1:];d=open(a,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:];o=j['bufferViews'][4]['byteOffset'];b=io.BytesIO();Image.open(png).convert('RGB').save(b,'JPEG',quality=96);b=b.getvalue();j['bufferViews'][4]['byteLength']=len(b);B=B[:o]+b+b'\0'*(-len(b)%4);j['buffers'][0]['byteLength']=len(B);s=json.dumps(j).encode();s+=b' '*(-len(s)%4);open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(B))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(B),0x004E4942)+B)
