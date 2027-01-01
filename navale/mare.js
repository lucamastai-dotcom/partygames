// Battaglia navale: regole e disegno. Mare 8 x 8, la flotta è un elenco [x, y, lunghezza, verticale]
const LM=8,FL=[4,3,3,2],LET='ABCDEFGH';
const celle=n=>Array.from({length:n[2]},(x,i)=>(n[1]+(n[3]?i:0))*LM+n[0]+(n[3]?0:i));
// Dentro il mare e senza toccarsi, nemmeno in diagonale
function valida(f){const o={};for(let i=0;i<f.length;i++){const n=f[i];if(n[0]<0||n[1]<0||n[0]+(n[3]?1:n[2])>LM||n[1]+(n[3]?n[2]:1)>LM)return false;for(const c of celle(n)){const x=c%LM,y=(c-x)/LM;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(y+a)*LM+x+b;if(x+b>=0&&x+b<LM&&k in o&&o[k]!==i)return false}}celle(n).forEach(c=>o[c]=i)}return true}
function acaso(){for(;;){const f=[];for(const l of FL){let n,t=0;do{const v=Math.random()<.5?1:0;n=[Math.floor(Math.random()*(v?LM:LM-l+1)),Math.floor(Math.random()*(v?LM-l+1:LM)),l,v]}while(!valida(f.concat([n]))&&++t<60);if(t>=60)break;f.push(n)}if(f.length===FL.length)return f}}
const buona=f=>Array.isArray(f)&&f.length===FL.length&&f.every((n,i)=>Array.isArray(n)&&n.length===4&&n[2]===FL[i]&&n.every(v=>v===Math.floor(v)&&v>=0&&v<=LM)&&n[3]<2)&&valida(f);
// Carte del mare: '.' ignoto, 'o' acqua, 'x' colpita, '#' affondata
function spara(f,m,c){const g=m.split('');if(g[c]!=='.')return {m:m,e:g[c]==='o'?'o':'x'};const n=f.find(z=>celle(z).indexOf(c)>=0);if(!n){g[c]='o';return {m:g.join(''),e:'o'}}g[c]='x';if(celle(n).every(k=>g[k]==='x')){celle(n).forEach(k=>g[k]='#');return {m:g.join(''),e:'#',l:n[2]}}return {m:g.join(''),e:'x'}}
const vivo=m=>(m.match(/[x#]/g)||[]).length<FL.reduce((a,b)=>a+b,0);
// Navi affondate ricostruite dalla carta, così il disegno non svela nulla
function relitti(m){const o=[],v={};for(let c=0;c<64;c++)if(m[c]==='#'&&!v[c]){const x=c%8,s=x<7&&m[c+1]==='#'?1:8;let l=0;for(let k=c;k<64&&m[k]==='#'&&(s===8||Math.floor(k/8)===Math.floor(c/8));k+=s){v[k]=1;l++}o.push([x,Math.floor(c/8),l,s===8?1:0])}return o}
const resta=m=>{const a=relitti(m).map(n=>n[2]);return FL.map(l=>{const i=a.indexOf(l);if(i<0)return [l,1];a.splice(i,1);return [l,0]})};
function nave(n,rotta){const l=n[2]*10,t=n[3]?'translate('+(n[0]*10+10)+' '+n[1]*10+') rotate(90)':'translate('+n[0]*10+' '+n[1]*10+')',c=rotta?['#3a3f4c','#555c6d','#2b2f39']:['#8d99ae','#dfe5ee','#5c677d'];
return '<g transform="'+t+'"><path d="M1 3.500Q1 1.800 2.500 1.800H'+(l-5)+'L'+(l-.8)+' 5L'+(l-5)+' 8.200H2.500Q1 8.200 1 6.500Z" fill="'+c[0]+'" stroke="'+c[2]+'" stroke-width=".7"/><rect x="'+(l/2-4)+'" y="3.400" width="6.500" height="3.200" rx=".8" fill="'+c[1]+'"/><circle cx="'+(l/2-6.500)+'" cy="5" r="1.300" fill="'+c[2]+'"/><circle cx="'+(l-7.500)+'" cy="5" r="1.500" fill="'+c[1]+'"/><path d="M'+(l-7.500)+' 5H'+(l-3.500)+'" stroke="'+c[2]+'" stroke-width=".9"/></g>'}
// o: flotta propria, mirini scelti, lettere
function mare(m,o){o=o||{};let h='<svg class="mare" viewBox="'+(o.let?'-6 -6 86.500 86.500':'-.5 -.5 81 81')+'"><rect width="80" height="80" rx="1.500" fill="#1f6fb0"/>';for(let i=0;i<64;i++)if((i+Math.floor(i/8))%2)h+='<rect x="'+i%8*10+'" y="'+Math.floor(i/8)*10+'" width="10" height="10" fill="#2a7dc0"/>';
if(o.let)for(let i=0;i<8;i++)h+='<text x="'+(i*10+5)+'" y="-1.500" class="lt">'+LET[i]+'</text><text x="-3.200" y="'+(i*10+7)+'" class="lt">'+(i+1)+'</text>';
(o.f||[]).forEach(n=>{if(!celle(n).every(c=>m[c]==='#'))h+=nave(n,0)});relitti(m).forEach(n=>h+=nave(n,1));
for(let i=0;i<64;i++){const x=i%8*10+5,y=Math.floor(i/8)*10+5;if(m[i]==='o')h+='<circle cx="'+x+'" cy="'+y+'" r="2" fill="#bfe3ff"/>';else if(m[i]==='x')h+='<path d="M'+(x-3)+' '+(y-3)+'l6 6m0 -6l-6 6" stroke="#ff5d3a" stroke-width="2.200" stroke-linecap="round"/>';else if(m[i]==='#')h+='<circle cx="'+x+'" cy="'+y+'" r="2.600" fill="#ff5d3a"/><circle cx="'+x+'" cy="'+y+'" r="1.300" fill="#ffd23f"/>'}
(o.mi||[]).forEach(c=>{const x=c%8*10+5,y=Math.floor(c/8)*10+5;h+='<g stroke="#ffd23f" stroke-width="1.200" fill="none"><circle cx="'+x+'" cy="'+y+'" r="3.200"/><path d="M'+x+' '+(y-5)+'V'+(y-1.500)+'M'+x+' '+(y+5)+'V'+(y+1.500)+'M'+(x-5)+' '+y+'H'+(x-1.500)+'M'+(x+5)+' '+y+'H'+(x+1.500)+'"/></g>'});return h+'</svg>'}
// Mira del computer: finisce le navi colpite, poi cerca a scacchiera
function furbo(m){const L=[];for(let c=0;c<64;c++)if(m[c]==='x'){const x=c%8,y=(c-x)/8,V=[[1,0],[-1,0],[0,1],[0,-1]],ok=(a,b)=>a>=0&&b>=0&&a<8&&b<8;V.forEach(([a,b])=>{if(!ok(x+a,y+b)||m[(y+b)*8+x+a]!=='.')return;L.push((y+b)*8+x+a);if(ok(x-a,y-b)&&m[(y-b)*8+x-a]==='x')for(let i=0;i<9;i++)L.push((y+b)*8+x+a)})}
if(!L.length)for(let c=0;c<64;c++)if(m[c]==='.'){const x=c%8,y=(c-x)/8;let t=false;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(x+b>=0&&x+b<8&&m[(y+a)*8+x+b]==='#')t=true;if(!t&&(x+y)%2)L.push(c)}if(!L.length)for(let c=0;c<64;c++)if(m[c]==='.')L.push(c);return L[Math.floor(Math.random()*L.length)]}
