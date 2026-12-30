import test from 'node:test';
import {execFileSync} from 'node:child_process';

test('production requires per-part photo review and preserves legacy packing',()=>{
 execFileSync('python3',['-B','-c',`
import json,tempfile,zipfile
from pathlib import Path
from pack_project import pack,check_references
from hatchback import demo
def reject(fn):
    try: fn()
    except ValueError: return
    raise AssertionError("unreviewed project accepted")
def review(key):
    return dict(ids=[key],angle='front',photo=0,observed='fixture',comparison='fixture')
def record(key):
    return dict(ids=[key],object=key,observed='fixture',estimates='fixture',photos=['https://example.org/image'],views=[review(key)])
with tempfile.TemporaryDirectory() as path:
    root=Path(path)
    p=demo()
    p['objects']=p['objects'][:1]
    p['objects'][0]['children'][0]['id']='asphalt'
    p['tracks']=[]
    p['shots']=[dict(start=0,end=11.5,camera='wide',environment='custom',motion='idle')]
    (root/'project.json').write_text(json.dumps(p))
    ref=root/'research.json'
    out=root/'film.zip'
    pack(root,root/'old.zip')
    reject(lambda:pack(root,out,production=True))
    row=record('street')
    def run():
        ref.write_text(json.dumps([row]))
        pack(root,out,ref,production=True)
    reject(run)
    row['views'].append(review('asphalt'))
    row['views'][1]['photo']=2
    reject(run)
    row['views'][1]['photo']=0
    row['views'][1]['comparison']=' '
    reject(run)
    assert not out.exists()
    row['views'][1]['comparison']='fixture'
    run()
    assert zipfile.ZipFile(out).namelist()==['project.json']
    p['format']='hafiz-custom-v1'
    p['models']=[dict(id='car')]
    reject(lambda:check_references(p,[row],production=True))
    check_references(p,[row,record('car')],production=True)
`],{cwd:'skills/hafiz-3d-director/scripts'});
});
