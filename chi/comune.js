// Parti in comune fra TV e telefono: mostriciattoli e collegamento
const COL=['#ffc933','#35c9c4','#ff7a59','#ff9ac1','#5a9bff','#a5d64a','#f4f0ea','#c98bff','#ff5d73','#9fd8ff'],DK=['#db9a12','#1b9c9a','#d9502f','#dd6a98','#3570d4','#79a828','#c4b8ac','#9a58d6','#c92f48','#5da5d6'];
const BODY=['M50 14C82 14 92 42 90 68C88 92 72 98 50 98S12 92 10 68C8 42 18 14 50 14Z',
'M22 22H78Q90 22 90 36V84Q90 98 76 98H24Q10 98 10 84V36Q10 22 22 22Z',
'M50 10Q58 10 64 24L92 82Q96 98 80 98H20Q4 98 8 82L36 24Q42 10 50 10Z',
'M50 4C74 4 78 22 78 42V80Q78 98 60 98H40Q22 98 22 80V42C22 22 26 4 50 4Z',
'M30 34C28 14 60 8 68 28C88 24 98 46 86 58C100 74 86 98 66 98H32C10 98 2 74 16 60C4 46 14 32 30 34Z',
'M50 6C56 28 92 44 90 70C88 92 70 98 50 98S12 92 10 70C8 44 44 28 50 6Z'];
const TOP=['<path d="M24 26Q14 12 20 2Q30 8 36 20ZM76 26Q86 12 80 2Q70 8 64 20Z" fill="#fff0e4"/>',
'<path d="M50 24V8" stroke="#3b0717" stroke-width="4"/><circle cx="50" cy="7" r="6" fill="#ff7a59"/>','',
'<path d="M22 50Q4 44 6 30M78 50Q96 44 94 30" stroke="#dd6a98" stroke-width="8" stroke-linecap="round" fill="none"/>','',''];
let uid=0;
function pet(n,m){const i=n%6;const y=i===2?56:i===3?38:52,c='c'+(++uid);
const eyes=i===1?'<circle cx="50" cy="'+y+'" r="17" fill="#fff"/><circle cx="52" cy="'+(y+2)+'" r="8" fill="#3b0717"/><circle cx="55" cy="'+(y-2)+'" r="3" fill="#fff"/>':
[37,63].map(x=>'<circle cx="'+x+'" cy="'+y+'" r="11" fill="#fff"/><circle cx="'+(x+1)+'" cy="'+(y+2)+'" r="5.5" fill="#3b0717"/><circle cx="'+(x+3)+'" cy="'+y+'" r="2" fill="#fff"/>').join('');
const q=y+22,mo=m==='sad'?'<path d="M38 '+(q+6)+'Q50 '+(q-4)+' 62 '+(q+6)+'" stroke="#3b0717" stroke-width="4" fill="none" stroke-linecap="round"/>':
m==='joy'?'<path d="M34 '+(q-2)+'H66Q64 '+(q+16)+' 50 '+(q+16)+'T34 '+(q-2)+'Z" fill="#3b0717"/><path d="M42 '+(q+11)+'Q50 '+(q+5)+' 58 '+(q+11)+'Q50 '+(q+17)+' 42 '+(q+11)+'Z" fill="#ff7a59"/>':
'<path d="M38 '+q+'Q50 '+(q+10)+' 62 '+q+'" stroke="#3b0717" stroke-width="4" fill="none" stroke-linecap="round"/>';
return '<svg viewBox="0 0 100 108" aria-hidden="true"><clipPath id="'+c+'"><path d="'+BODY[i]+'"/></clipPath><ellipse cx="34" cy="100" rx="13" ry="7" fill="'+DK[n]+'"/><ellipse cx="66" cy="100" rx="13" ry="7" fill="'+DK[n]+'"/>'+TOP[i]+'<path d="'+BODY[i]+'" fill="'+DK[n]+'"/><g clip-path="url(#'+c+')"><ellipse cx="40" cy="44" rx="46" ry="54" fill="'+COL[n]+'"/></g>'+eyes+mo+'</svg>'}


const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const rnd=(n,a)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>a[x%a.length]).join('');
// Ponti pubblici MQTT, usati tutti insieme: basta che ne funzioni uno.
const PONTI=window.PONTI||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://mqtt.eclipseprojects.io/mqtt'];
// Dal codice della stanza nascono il canale e la chiave: chi non ha il codice non legge nulla.
async function stanza(code,tv,onMsg,onNet){
const enc=new TextEncoder(),dec=new TextDecoder(),base=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']);
const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('chi-di-noi-v1'),iterations:150000},base,384));
const ch='cdn/'+Array.from(bits.slice(0,16),x=>x.toString(16).padStart(2,'0')).join(''),key=await crypto.subtle.importKey('raw',bits.slice(16),'AES-GCM',false,['encrypt','decrypt']);
const out=ch+(tv?'/t':'/v'),inn=ch+(tv?'/v':'/t'),seen=new Set(),up=new Set();let closed=false;
const L=PONTI.map(u=>{const c=mqtt.connect(u,{clientId:'cdn'+rnd(14,'abcdefghijkmnpqrstuvwxyz23456789'),clean:true,reconnectPeriod:2500,connectTimeout:8000,keepalive:25});
c.on('connect',()=>c.subscribe(inn,e=>{if(!e&&!closed){up.add(u);onNet(up.size)}}));c.on('close',()=>{up.delete(u);if(!closed)onNet(up.size)});c.on('error',()=>{});
c.on('message',async(t,b)=>{try{if(b.length>9000)return;const p=new Uint8Array(b),m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},key,p.slice(12))));
if(seen.has(m.i))return;seen.add(m.i);if(seen.size>400)seen.delete(seen.values().next().value);if(!closed)onMsg(m.m)}catch(e){}});return c});
return {send:async m=>{const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,enc.encode(JSON.stringify({i:rnd(10,'abcdefghijkmnpqrstuvwxyz23456789'),m:m})))),p=new Uint8Array(12+ct.length);p.set(iv);p.set(ct,12);L.forEach(c=>{if(c.connected)c.publish(out,p)})},
wake:()=>L.forEach(c=>{if(!c.connected)c.reconnect()}),close:()=>{closed=true;L.forEach(c=>c.end(true))}}}
