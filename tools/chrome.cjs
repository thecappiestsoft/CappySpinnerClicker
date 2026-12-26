'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{spawn}=require('child_process'),wait=ms=>new Promise(r=>setTimeout(r,ms));
const EXE=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(x=>x&&fs.existsSync(x));
const TY={js:'text/javascript',css:'text/css',svg:'image/svg+xml',html:'text/html; charset=utf-8',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
exports.wait=wait;
exports.open=async(root,shots,url)=>{
 const web=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'Content-Type':TY[f.split('.').pop()]||'application/octet-stream'});r.end(d)})});
 await new Promise(r=>web.listen(0,'127.0.0.1',r));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cappyspinner-')),ch=spawn(EXE,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--lang=pl','about:blank'],{stdio:'ignore'});
 const pf=path.join(dir,'DevToolsActivePort');for(let i=0;!fs.existsSync(pf)&&i<150;i++)await wait(100);await wait(200);
 const[port,p2]=fs.readFileSync(pf,'utf8').split('\n'),ws=new WebSocket(`ws://127.0.0.1:${port}${p2}`);await new Promise(r=>ws.onopen=r);
 let id=0;const W=new Map(),errors=[],reqs=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const w=W.get(m.id);W.delete(m.id);m.error?w[1](new Error(m.error.message)):w[0](m.result);return}
  if(m.method==='Runtime.exceptionThrown')errors.push(JSON.stringify(m.params.exceptionDetails).slice(0,600));
  if(m.method==='Runtime.consoleAPICalled'&&/error|warn/.test(m.params.type))errors.push('console: '+JSON.stringify(m.params.args).slice(0,300));
  if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push('log: '+m.params.entry.text+' '+m.params.entry.url);
  if(m.method==='Network.requestWillBeSent')reqs.push(m.params.request.url)};
 const cdp=(method,params={},sessionId)=>new Promise((a,b)=>{const n=++id;W.set(n,[a,b]);ws.send(JSON.stringify({id:n,method,params,sessionId}))});
 const tab=async(w,h,mobile,url)=>{const{browserContextId}=await cdp('Target.createBrowserContext'),{targetId}=await cdp('Target.createTarget',{url:'about:blank',browserContextId}),{sessionId:s}=await cdp('Target.attachToTarget',{targetId,flatten:true});
  for(const d of['Runtime','Page','Network','Log'])await cdp(d+'.enable',{},s);
  const size=(w,h,mobile)=>cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:!!mobile},s);
  await size(w,h,mobile);if(mobile)await cdp('Emulation.setTouchEmulationEnabled',{enabled:true},s);
  const ev=async x=>{const r=await cdp('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true},s);if(r.exceptionDetails)throw new Error(x.slice(0,200)+' -> '+JSON.stringify(r.exceptionDetails.exception||r.exceptionDetails).slice(0,500));return r.result.value};
  const go=async u=>{await cdp('Page.navigate',{url:u},s);for(let i=0;i<200;i++){if(await ev('document.readyState==="complete"&&location.href!=="about:blank"').catch(()=>0))break;await wait(50)}await wait(300)};
  await go(url||base);
  return{ev,go,size,s,reload:()=>go(base),shot:async n=>{await cdp('Page.bringToFront',{},s);const r=await cdp('Page.captureScreenshot',{format:'png'},s);fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(r.data,'base64'))},
   touch:async(x,y)=>{await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]},s);await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]},s)},
   click:async(x,y)=>{for(const t of['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type:t,x,y,button:'left',clickCount:1},s)},
   key:async(key,code,vk)=>{for(const t of['keyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type:t,key,code,windowsVirtualKeyCode:vk,text:t==='keyDown'&&key===' '?' ':undefined},s)}}};
 const base=url||`http://127.0.0.1:${web.address().port}/`;
 return{tab,errors,reqs,base,close:async()=>{ch.kill();web.close();web.closeAllConnections();await wait(500);try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:5})}catch{}}}};
