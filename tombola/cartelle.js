// In comune fra TV e telefono: premi e cartelle.
const PREMI=['Ambo','Terno','Quaterna','Cinquina','Tombola'],PUNTI=[1,2,3,5,10];
// Numeri casuali ripetibili: dallo stesso seme nasce sempre la stessa cartella
function caso(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return ()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// 3 righe per 9 colonne, 5 numeri per riga; colonne 1-9, 10-19 ... 80-90
function cartella(seme){const r=caso(seme);for(;;){const n=Array(9).fill(1);for(let x=6;x;){const c=Math.floor(r()*9);if(n[c]<3){n[c]++;x--}}
const G=[0,1,2].map(()=>Array(9).fill(0)),left=[5,5,5],col=n.map((v,c)=>[v+r()*.5,c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);let ok=true;
for(const c of col){const R=[0,1,2].map(i=>[left[i]+r()*.9,i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).filter(i=>left[i]>0).slice(0,n[c]).sort();if(R.length<n[c]){ok=false;break}
const a=c?c*10:1,b=c===8?90:c*10+9,S=new Set();while(S.size<n[c])S.add(a+Math.floor(r()*(b-a+1)));const v=Array.from(S).sort((x,y)=>x-y);R.forEach((i,j)=>{G[i][c]=v[j];left[i]--})}
if(ok&&left.every(x=>!x))return G}}
const cartelle=(qid,id,n)=>Array.from({length:n},(x,i)=>cartella(qid+'/'+id+'/'+i));
// Premio valido? has(n) dice se il numero vale. Restituisce la cartella vincente, o -1
function vince(C,pr,has){return C.findIndex(g=>{const f=g.map(r=>r.filter(n=>n&&has(n)).length);return pr<4?f.some(x=>x>=pr+2):f[0]+f[1]+f[2]===15})}
const cartHTML=(g,has,extra)=>'<div class="cart">'+g.map(r=>r.map(n=>n?'<'+(extra?'button data-n="'+n+'"':'span')+' class="n'+(has(n)?' ok':'')+'">'+n+'</'+(extra?'button':'span')+'>':'<i></i>').join('')).join('')+'</div>';
