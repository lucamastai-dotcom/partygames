// Barattoli: pile, fisica (Matter.js) e disegno. Unità: scena larga 100, piano del banco a y=72
const CW=9,CH=11,PIANO=72,U=6;
const LIV=[{f:[[50,4]],b:[26,74]},{f:[[50,4]],b:[26,74],p:2},{f:[[30,3],[70,3]],b:[10,90],n:4},{f:[[50,5]],b:[21,79],n:4},{f:[[50,5]],b:[21,79],p:3,n:4}];
function pila(l){const L=LIV[l%LIV.length],o=[];L.f.forEach(f=>{for(let r=0;r<f[1];r++)for(let i=0;i<f[1]-r;i++)o.push({x:f[0]+(i-(f[1]-r-1)/2)*(CW+.4),y:PIANO-CH/2-r*CH,a:0,t:0,r:r,c:(i+r)%3})});
const alti=o.filter(c=>c.r>0);alti[Math.floor(Math.random()*alti.length)].t=1;if(L.p){const g=o.filter(c=>!c.r).sort(()=>Math.random()-.5);for(let i=0;i<L.p;i++)g[i].t=2}return o}
function mondo(cans,l){const M=Matter,e=M.Engine.create({positionIterations:10,velocityIterations:8}),b=LIV[l%LIV.length].b,W={e:e,C:[],V:[],giu:0,punti:0,n:0};
M.Composite.add(e.world,M.Bodies.rectangle((b[0]+b[1])/2*U,(PIANO+2)*U,(b[1]-b[0])*U,4*U,{isStatic:true,friction:.5}));
cans.forEach(c=>{const B=M.Bodies.rectangle(c.x*U,c.y*U,CW*U,CH*U,{angle:c.a,friction:.38,frictionStatic:.65,restitution:.18,density:c.t===2?.004:.001,chamfer:{radius:4}});M.Composite.add(e.world,B);W.C.push({b:B,t:c.t,c:c.c,hp:c.t===2?2:1})});return W}
const foto=W=>W.C.map(c=>({x:c.b.position.x/U,y:c.b.position.y/U,a:c.b.angle,t:c.t,c:c.c,hp:c.hp}));
function cade(W,c){W.giu++;W.punti+=c.t===1?3:1;W.C.splice(W.C.indexOf(c),1)}
// La palla arriva da chi guarda: i barattoli presi in pieno volano dietro il banco, i vicini ricevono la spinta, gli altri crollano da soli
function colpisci(W,X,Y,f){const M=Matter,R=3.2;let presi=0;W.n=0;W.C.slice().forEach(c=>{const B=c.b,dx=X-B.position.x/U,dy=Y-B.position.y/U,s=Math.sin(-B.angle),k=Math.cos(-B.angle),lx=dx*k-dy*s,ly=dx*s+dy*k,d=Math.hypot(Math.max(0,Math.abs(lx)-CW/2),Math.max(0,Math.abs(ly)-CH/2)),q=Math.hypot(dx,dy)||1;
if(d<R){presi++;if(--c.hp<=0){M.Composite.remove(W.e.world,B);W.V.push({x:B.position.x/U,y:B.position.y/U,vx:-dx*5+(Math.random()-.5)*14,vy:-34-f*26,a:B.angle,va:(Math.random()-.5)*16,t:c.t,c:c.c,z:0});cade(W,c)}else{M.Body.setVelocity(B,{x:-dx/q*5,y:-2});M.Body.setAngularVelocity(B,-dx*.02)}}
else if(d<R+9.5){const v=(3.7+f*6.5)*(1-(d-R)/9.5);M.Body.setVelocity(B,{x:-dx/q*v*1.25,y:-dy/q*v-.6});M.Body.setAngularVelocity(B,(Math.random()-.5)*.25-dx/q*.06)}});return presi}
// Un passo da 1/60 di secondo; vero quando è tutto fermo
function passo(W){Matter.Engine.update(W.e,1000/60);W.n++;let v=0;W.C.slice().forEach(c=>{const y=c.b.position.y/U;if(y>PIANO+9){W.V.push({x:c.b.position.x/U,y:y,vx:c.b.velocity.x*10,vy:c.b.velocity.y*10,a:c.b.angle,va:c.b.angularVelocity*60,t:c.t,c:c.c,z:-1});Matter.Composite.remove(W.e.world,c.b);cade(W,c)}else v=Math.max(v,c.b.speed+c.b.angularSpeed*20)});
W.V=W.V.filter(o=>{o.vy+=150/60;o.x+=o.vx/60;o.y+=o.vy/60;o.a+=o.va/60;if(o.z>=0)o.z=Math.min(1,o.z+1/40);return o.y<135});return W.n>50&&(v<.28||W.n>300)}
const LATTE=[['#e2452f','#fff0e4'],['#2c9f9c','#ffd23f'],['#3f74d8','#fff0e4']];
function lattina(x,o){const g=o.t===1?['#ffc21a','#fff6c9']:o.t===2?['#4b4f5c','#9aa0ae']:LATTE[o.c],w=CW,h=CH,s=o.z>0?1-o.z*.45:1;x.save();x.translate(o.x,o.y);x.rotate(o.a);x.scale(s,s);if(o.z>0)x.globalAlpha=1-o.z*.25;
const l=x.createLinearGradient(-w/2,0,w/2,0);l.addColorStop(0,'#0005');l.addColorStop(.25,'#fff5');l.addColorStop(.5,'#fff0');l.addColorStop(1,'#0005');
x.fillStyle=g[0];x.fillRect(-w/2,-h/2+.6,w,h-1.2);x.fillStyle=g[1];x.fillRect(-w/2,-1.8,w,3.6);if(o.t===1){x.fillStyle='#b36b00';x.font='700 4px Arial,sans-serif';x.textAlign='center';x.fillText('3',0,1.45)}if(o.t===2){x.fillStyle='#4b4f5c';x.font='700 2.700px Arial,sans-serif';x.textAlign='center';x.fillText('PIOMBO',0,1,w-1)}
x.fillStyle=l;x.fillRect(-w/2,-h/2+.6,w,h-1.2);x.fillStyle='#c9ced8';x.fillRect(-w/2,-h/2,w,1.1);x.fillRect(-w/2,h/2-1.1,w,1.1);if(o.t===2&&o.hp===1){x.strokeStyle='#111a';x.lineWidth=.5;x.beginPath();x.moveTo(-2,-5);x.lineTo(0,-3);x.lineTo(-1,-1.9);x.stroke()}x.restore()}
function palla(x,a,b,r){const q=x.createRadialGradient(a-r*.35,b-r*.4,r*.1,a,b,r);q.addColorStop(0,'#fff');q.addColorStop(.35,'#ff8a6b');q.addColorStop(1,'#b3261a');x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=q;x.fill()}
// Forza del lancio (0-1) in altezza del colpo: piano in basso, forte in alto
const quota=h=>82-h*74;
