import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Run against a real Chromium browser, without dependencies (Node >=22).
// CHROME_PATH can point to Chrome/Edge on any platform.
const browser = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => p && existsSync(p));
assert(browser, 'Set CHROME_PATH to a Chromium executable');
const profile = await mkdtemp(join(tmpdir(), 'balance-qa-'));
const page = pathToFileURL(process.argv[2] ? resolve(process.argv[2]) : resolve(dirname(fileURLToPath(import.meta.url)), '../static/lab/balance/index.html')).href;
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, page], { windowsHide: true, stdio: 'ignore' });
const pause = ms => new Promise(r => setTimeout(r,ms));
let socket;
try {
  let port;
  for(let i=0;i<120;i++){
    try {port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]; if(port) break;} catch{}
    await pause(100);
  }
  assert(port,'Chromium debugging port unavailable');
  const tabs=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const tab=tabs.find(t=>t.type==='page'&&t.url===page)??tabs.find(t=>t.type==='page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true});});
  let id=0;
  const pending=new Map();
  socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(new Error(JSON.stringify(m.error))):ok(m.result);}});
  const cdp=(method,params={})=>new Promise((ok,no)=>{const n=++id;pending.set(n,[ok,no]);socket.send(JSON.stringify({id:n,method,params}));});
  const run=async expression=>{const v=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});assert(!v.exceptionDetails,JSON.stringify(v.exceptionDetails));return v.result.value;};
  for(let i=0;i<100&&!await run('typeof startLevel === "function"');i++)await pause(100);
  assert(await run('typeof startLevel === "function"'));
  // Mobile-size real pointer events through the controls for the two original failures.
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const tap=async sel=>{
    const rect=await run(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)throw Error('Missing control');el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});
    await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(40);
  };
  await run('startLevel(3)');
  await tap('.pan .token[data-side="L"][data-kind="x"]');
  await tap('.pan .token[data-side="R"][data-kind="k"]');
  await tap('#ops button[data-op="div"][data-k="2"]');
  assert.equal(await run('fmtEq(state)'), '−4 = −x');
  await tap('#hintBtn'); assert.match(await run('$("toast").innerText'), /係數是負數/);
  await tap('#hintBtn'); assert.equal(await run('document.querySelector(".hintpulse").dataset.k'),'-1');
  await tap('#ops button[data-op="mul"][data-k="-1"]');
  assert.equal(await run('fmtEq(state)'), '4 = x');assert.equal(await run('done'),true);
  assert.equal(await run('hintLevel'),2);
  await run('startLevel(1)');
  await tap('.tray .token[data-add="w"]');assert.equal(await run('fmtEq(state)'), '3x + 1 = 13');
  await tap('#hintBtn');assert.match(await run('$("toast").innerText'), /數字在同一邊/);
  await tap('#hintBtn');assert.equal(await run('document.querySelector(".hintpulse").dataset.kind'),'k');
  await tap('.pan .token[data-side="L"][data-kind="k"]');
  await tap('#hintBtn');assert.match(await run('$("toast").innerText'), /提示一/);assert.match(await run('$("toast").innerText'), /同除/);assert.equal(await run('hintLevel'),2);
  // Traverse reachable alternate states and check the rendered hint control and
  // solution invariance after each move, then follow the hints all the way to a win.
  const result=await run(`(()=>{
    const answers=[5,4,4,4,-5,-6,8,9];
    const clone=s=>JSON.parse(JSON.stringify(s));
    const eq=(st,x)=>(st.a[0]/st.a[1]*x+st.b[0]/st.b[1])-(st.c[0]/st.c[1]*x+st.d[0]/st.d[1]);
    const ensure=(ok,msg)=>{if(!ok)throw Error(msg+'; L'+(cur+1)+': '+fmtEq(state));};
    const restore=(i,s)=>{startLevel(i);state=clone(s);render();checkWin();};
    const move=el=>{
      if(el.dataset.side)removeToken(el.dataset.side,el.dataset.kind);
      else if(el.dataset.add)addToken(el.dataset.add);
      else if(el.dataset.op)el.click();
      else throw Error('Unexpected control');
    };
    const selector=el=>el.dataset.side?'.pan .token[data-side="'+el.dataset.side+'"][data-kind="'+el.dataset.kind+'"]':el.dataset.add?'.tray .token[data-add="'+el.dataset.add+'"]':'#ops button[data-op="'+el.dataset.op+'"][data-k="'+el.dataset.k+'"]';
    let total=0,transitions=0;const perLevel=[];
    for(let i=0;i<8;i++){
      startLevel(i);const start=clone(state);const par=LEVELS[i].par;
      const queue=[{st:start,depth:0}];const seen=new Set([JSON.stringify(start)]);let n=0;
      while(queue.length){
        const {st,depth}=queue.shift();restore(i,st);if(done)continue;
        ensure(Math.abs(eq(state,answers[i]))<1e-9,'Original solution was not preserved');
        if(depth<3){
          const sels=Array.from(document.querySelectorAll('.pan .token,.tray .token,#ops button')).map(selector);
          for(const sel of sels){restore(i,st);move(document.querySelector(sel));transitions++;
            ensure(Math.abs(eq(state,answers[i]))<1e-9,'Move altered the solution');
            const next=clone(state),key=JSON.stringify(next);if(!done&&!seen.has(key)){seen.add(key);queue.push({st:next,depth:depth+1});}
          }
        }
        restore(i,st);let count=0;
        while(!done&&count<6){
          const prior=JSON.stringify(state);const hint=suggest();
          $('hintBtn').click();ensure(hintPhase===1&&$('toast').innerText.includes('提示一'),'First hint did not reset');
          $('hintBtn').click();const el=document.querySelector(hint.sel);
          ensure(el&&el.classList.contains('hintpulse')&&hint.sel!=='#undoBtn','Unavailable or non-progressing hint');
          move(el);ensure(JSON.stringify(state)!==prior,'Hint made no change');
          ensure(Math.abs(eq(state,answers[i]))<1e-9,'Hint altered the solution');count++;
        }
        ensure(done,'Hints failed to reach the solution');if(depth===0)ensure(count===par,'Golden path star count changed');n++;
      }
      total+=n;perLevel.push(n);
    }
    return {total,transitions,perLevel,answers};
  })()`);
  assert.equal(result.perLevel.length,8);
  console.log(JSON.stringify({mobileOriginalCases:'PASS (2/2)',...result},null,2));
}finally{
  if(socket)socket.close();child.kill();
  await pause(500);
  // Only the new isolated test browser profile is eligible for removal.
  if(dirname(resolve(profile))===resolve(tmpdir())&&profile.split(/[\\/]/).at(-1).startsWith('balance-qa-')){
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:150}).catch(()=>{});
  }
}
