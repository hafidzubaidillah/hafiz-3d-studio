import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('Director download matches skill sources and Studio version',()=>{
 const script=fileURLToPath(new URL('../tools/sync_director.py',import.meta.url));
 execFileSync(process.platform==='win32'?'python':'python3',[script,'--check']);
});
