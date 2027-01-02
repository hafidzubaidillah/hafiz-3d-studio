"""Build Studio examples from the five Blender exports. Never alter the heritage ZIPs."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json,struct,subprocess,sys,zipfile
here=Path(__file__).resolve().parent
pack=here.parents[1]/'skills/hafiz-3d-director/scripts/pack_project.py'
keys=['scoopy','ninja','avanza','supra','carry']
def merge(data):
 n=struct.unpack_from('<I',data,12)[0]
 doc=json.loads(data[20:20+n])
 clip=dict(name='Demo',channels=[],samplers=[])
 for anim in doc['animations']:
  base=len(clip['samplers'])
  for ch in anim['channels']:
   ch['sampler']+=base
   clip['channels'].append(ch)
  clip['samplers']+=anim['samplers']
 doc['animations']=[clip]
 raw=json.dumps(doc,separators=(',',':')).encode()
 raw+=b' '*(-len(raw)%4)
 rest=data[20+n:]
 return struct.pack('<4sIII4s',b'glTF',2,20+len(raw)+len(rest),len(raw),b'JSON')+raw+rest
def demo(k,i,ref):
 data=merge((here/(k+'.glb')).read_bytes())
 h=[.55,.56,.78,.62,.85][i]
 scale=1 if i<2 else 2.2
 scene=dict(format='hafiz-custom-v1',title='HAFIZ | '+ref['name'],aspect='landscape',duration=6,background='#e7edf3',
  models=[dict(id=k,file='models/'+k+'.glb',clip='Demo')],
  camera=dict(eye=[-2.15*scale,h+.96*scale,-2.5*scale],target=[0,h,0],fov=32),
  tracks=[dict(target=k,property='rotation',easing='linear',keys=[dict(time=t,value=[0,v,0]) for t,v in [(0,0),(3,3.14),(6,6.283185)]])])
 row=dict(ref,object=ref['name'],ids=[k],estimates='Dimensi dan detail kabin diestimasi dari proporsi. Satuan meter.',
  views=[dict(photo=j,angle=a,ids=[k],observed=ref['observed'],comparison=ref['review'][j]) for j,a in enumerate(['depan','belakang'])])
 with TemporaryDirectory() as d:
  root=Path(d);(root/'models').mkdir()
  (root/'models'/(k+'.glb')).write_bytes(data)
  (root/'project.json').write_text(json.dumps(scene))
  (root/'research.json').write_text(json.dumps([row]))
  subprocess.run([sys.executable,str(pack),str(root),str(here/(k+'.zip')),'--production','--references',str(root/'research.json')],check=True)
 with zipfile.ZipFile(here/(k+'-source.zip'),'w',8) as z:z.write(here/(k+'.blend'),k+'.blend')
if __name__=='__main__':
 for i,ref in enumerate(json.loads((here/'references.json').read_text())):
  demo(keys[i],i,ref)
