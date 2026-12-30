// Disegno: lavagna 1000x750, ogni tratto ha numero, colore, spessore e punti
function tratto(x,s,da){const p=s.p;if(p.length<2)return;x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle=s.c;x.lineWidth=s.w;if(p.length===2){x.beginPath();x.arc(p[0],p[1],s.w/2,0,7);return x.fill()}
let i=Math.max(0,(da||0)-6);i-=i%2;x.beginPath();x.moveTo(p[i],p[i+1]);for(i+=2;i<p.length-2;i+=2)x.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);x.lineTo(p[p.length-2],p[p.length-1]);x.stroke()}
const COLORI=['#1b1b1f','#8a8f98','#d92b2b','#f28c1e','#f5cf1b','#2f9e44','#2b6fe0','#8b45c9','#ff86b6','#8a5a34'];
