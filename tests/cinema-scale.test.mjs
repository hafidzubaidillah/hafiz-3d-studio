import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {execFileSync} from 'node:child_process';
register('./three-cdn-loader.mjs',import.meta.url);
const {filmEnabled}=await import('../engine/visual.js');

test('automatic film is independent of viewport and respects hardware and overrides',()=>{
 for(const gb of [undefined,8,16]) assert.equal(filmEnabled('auto',true,gb),true);
 assert.equal(filmEnabled('auto',true,4),false);
 assert.equal(filmEnabled('film',true,2),true);
 assert.equal(filmEnabled('film',false,8),false);
 assert.equal(filmEnabled('light',true,8),false);
});

test('scale audit checks measured parts against their own research group',()=>{
 execFileSync('python3',['-B','-c',`
from pack_project import check_scale
part=dict(id='papan',type='box',size=[1.2,.1,.6])
project=dict(objects=[dict(id='meja',type='group',children=[part])])
m=dict(id='papan',axis='x',minM=.79,maxM=.81)
row=dict(ids=['meja'],measurements=[m])
check_scale(project,[row],1.5)
for r,n in [(row,1),(row,float('nan')),(dict(row,ids=['rak']),1.5),
            (dict(row,measurements=[]),1.5),(dict(row,measurements=[m,m]),1.5)]:
    try: check_scale(project,[r],n)
    except ValueError: continue
    raise AssertionError('Invalid scale accepted')
`],{cwd:'skills/hafiz-3d-director/scripts'});
});

test('CLI packs legacy and measured sets and refuses an oversized part',()=>{
 execFileSync('python3',['-B','-c',`
import json,subprocess,sys,tempfile,zipfile
from pathlib import Path
with tempfile.TemporaryDirectory() as d:
    root=Path(d)
    p=dict(version=1,motionRig='articulated',universe='hafiz-v1',character='HAFIZ_001',duration=3,shots=[dict(start=0,end=3,motion='idle',camera='wide',environment='custom')],objects=[dict(id='papan',type='box',size=[1.2,.1,.6],color='#eeeeee')])
    (root/'project.json').write_text(json.dumps(p))
    out=root/'test.zip'
    cmd=[sys.executable,'pack_project.py',d,str(out)]
    subprocess.run(cmd,check=True)
    ref=root/'research.json'
    ref.write_text(json.dumps([dict(ids=['papan'],object='test',photos=['https://example.org/test'],observed='test',estimates='test',measurements=[dict(id='papan',axis='x',minM=.79,maxM=.81)])]))
    cmd.extend(['--references',str(ref),'--require-references','--units-per-meter'])
    subprocess.run(cmd+['1.5'],check=True)
    assert zipfile.ZipFile(out).namelist()==['project.json']
    out.unlink()
    result=subprocess.run(cmd+['1'],capture_output=True,text=True)
    assert result.returncode and 'papan.x' in result.stderr and not out.exists()
`],{cwd:'skills/hafiz-3d-director/scripts'});
});
