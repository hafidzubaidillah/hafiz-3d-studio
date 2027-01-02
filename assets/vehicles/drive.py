"""Generate an independent five-vehicle rolling demo using the exported pivots."""
from pack import here,keys,pack,json,struct,TemporaryDirectory,Path,subprocess,sys,zipfile
from math import sin,cos
def distance(i):
 u=min(i/144,1)
 return 8*u*u*(3-2*u)
def drive(data,r):
 n=struct.unpack_from('<I',data,12)[0]
 d=json.loads(data[20:20+n])
 binary=bytearray(data[28+n:])
 def floats(buf,kind):
  chunk=struct.pack('<%df'%len(buf),*buf)
  d['bufferViews'].append(dict(buffer=0,byteOffset=len(binary),byteLength=len(chunk)))
  binary.extend(chunk)
  a=dict(bufferView=len(d['bufferViews'])-1,componentType=5126,count=146,type=kind)
  if kind=='SCALAR':a.update(min=[0],max=[145/24])
  d['accessors'].append(a)
  return len(d['accessors'])-1
 times=floats([i/24 for i in range(146)],'SCALAR')
 samplers=[];targets=[]
 for idx,node in enumerate(d['nodes']):
  name=node.get('name','')
  if not name.startswith('Wheel_'):continue
  radius=r[name] if isinstance(r,dict) else r
  if not samplers or isinstance(r,dict):
   quat=floats([v for i in range(146) for v in (-sin(distance(i)/(2*radius)),0,0,cos(distance(i)/(2*radius)))],'VEC4')
   samplers.append(dict(input=times,output=quat))
  targets.append(dict(sampler=len(samplers)-1,target=dict(node=idx,path='rotation')))
 d['animations'].append(dict(name='Jalan',samplers=samplers,channels=targets))
 d['buffers'][0]['byteLength']=len(binary)
 raw=json.dumps(d,separators=(',',':')).encode()
 raw+=b' '*(-len(raw)%4)
 return struct.pack('<4sIII4s',b'glTF',2,28+len(raw)+len(binary),len(raw),b'JSON')+raw+struct.pack('<I4s',len(binary),b'BIN\0')+binary
with TemporaryDirectory() as path:
 p=Path(path);(p/'models').mkdir()
 models=[];tracks=[];refs=json.loads((here/'references.json').read_text())
 for k,r,x,ref in zip(keys,[.2424,dict(Wheel_Front=.2929,Wheel_Rear=.3059),.3202,.332,.285],[-4.4,-2.8,-.6,2.2,5],refs):
  name='models/'+k+'.glb'
  with zipfile.ZipFile(here/(k+'.zip')) as z:(p/name).write_bytes(drive(z.read(name),r))
  ref.update(ids=[k],object=ref['name'],estimates='Skala desain dalam meter. Radius ban '+str(r),
    views=[dict(photo=j,angle=a,ids=[k],observed=ref['observed'],comparison=ref['review'][j]) for j,a in enumerate(['depan','belakang'])])
  models.append(dict(id=k,file=name,clip='Jalan'))
  tracks.append(dict(target=k,property='position',easing='linear',keys=[dict(time=i/24,value=[x,0,4-distance(i)]) for i in range(145)]))
 q=dict(format='hafiz-custom-v1',title='HAFIZ | Uji jalan',duration=6,aspect='landscape',background='#dce7ee',camera=dict(eye=[-6,7,-17],target=[0,.72,0],fov=39),models=models,tracks=tracks)
 (p/'project.json').write_text(json.dumps(q));(p/'research.json').write_text(json.dumps(refs))
 subprocess.run([sys.executable,str(pack),str(p),str(here/'jalan.zip'),'--production','--references',str(p/'research.json')],check=True)
