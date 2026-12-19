import {azar,PI,cos,sin,tau} from './malla.js'
// Figuras de tinta independientes del visor y de sus luces.
export function componer(c,e,V,top,{leaf,line,rect,col}){
 const j=e.j,purple=(j===1||j===8)&&V||j===3
 const verdes=purple?['#522043','#87335a','#a84b67','#773655']:['#286333','#4f8935','#81ae36','#669e3c']
 const vein=purple?'#f9d6bb':'#bdd669'
 const curva=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
 function hoja(x,y,a,L,W,k,anatomia='lisa'){
  c.save();c.translate(x,y);c.rotate(a);c.scale(W/100,L/300)
  const p=new Path2D();p.moveTo(0,0)
  for(let s of [-1,1])for(let i=0;i<=68;i++){
   const u=s===-1?i/68:1-i/68
   let w=Math.max(0,sin(PI*u))**.66,f=1
   if(anatomia==='rucula')f=.71+.32*u+.39*sin(PI*u*9)
   if(anatomia==='crespo')f=.7+.72*u+.21*sin(PI*17*u+s)
   if(anatomia==='perejil')f=.58+.69*u+.21*cos(PI*7*u)+.11*cos(PI*22*u)
   if(anatomia==='col')f=.75+.58*u+.068*sin(PI*u*13+s)
   if(anatomia==='basil')f=1.15-.46*u+.04*cos(47*u)
   if(anatomia==='esp')f=1.19-.5*u+.41*Math.exp(-((u-.18)**2)/.008)
   p.lineTo(s*96*w*f+10*sin(u*5),-300*u)
  }
  p.closePath();c.fillStyle=verdes[k%4];c.fill(p);c.clip(p)
  curva('M0 0L-10 -320L175 -323L183 10Z','#143d2a29')
  const aV=(j===3?9:5)
  line(0,5,-7,-281,aV,vein)
  for(let n=1;n<9;n++)for(let s of [-1,1]){
   let Y=-29*n,w=88*sin(n*.33)
   line(-.6*n,Y,s*w,Y-43,j===3?4:2.7,vein)
   line(s*w*.5,Y-22,s*w*.49,Y-43,1.65,vein)
  }
  c.restore()
 }
 c.save();c.translate(320,top+(top>100?313:326))
 if(j<=4||j===8){
  for(let i=0;i<22;i++){
   const a=2.4*i,l=486-i*17
   let shape=['esp','col','rucula','col','crespo'][j]||'basil'
   if(j===4&&!V)shape='col'
   hoja(-36*sin(a),42*cos(a),a,l,l*(j===2?.166:j===0?.29:j===8?.316:.41),i,shape)
  }
 }else if(j<=7){
  for(let n=0;n<13;n++){
   const a=(n-6)*.122,h=590+azar(j,n)*232
   c.save();c.translate((n-6)*21,452);c.rotate(a*.53)
   line(0,0,0,-h,j===7?48:11,j===7?'#a9c74e':'#6ca435')
   line(-6,0,-6,-h,j===7?8:3,'#d8e686')
   for(let k=0;k<6;k++)for(let s of [-1,1]){
    let y=-h+k*67,ang=s*(1.07-.1*k)
    if(j===7&&y>-490)continue
    hoja(0,y,ang,134+33*sin(k),j===5?(V?20:62):44,2*n+k+(s===1?1:0),j===5?'col':'perejil')
   }
   c.restore()
  }
 }else if(j<=11){
  for(let n=0;n<9;n++){
   c.save();c.translate((n-4)*68,366);c.rotate(.08*(n-4)+.25)
   const w=j===10?19:j===11?56:27
   for(let k=0;k<3;k++)hoja(0,-130,(k-1)*.27,745,w,n+k)
   if(j!==10){
    rect(-w*.72,-340,1.44*w,312,j===9&&V?'#a24a67':'#f3e7bc')
    rect(-w*.26,-344,w*.96,314,'#acc36968')
    for(let k=0;k<5;k++)line(k*4-11,-29,k*13-20,24+17*cos(k),2,'#ebdd95')
   }
   c.restore()
  }
  if(j===10)for(let k of [-1,1,0]){
   c.save();c.translate(k*195,k===0?150:-57);c.rotate(k*.46+.12)
   curva('M0 -233C-17 -119 -159 -136 -161 18C-154 194 147 199 156 16C168 -112 28 -113 0 -233Z',col)
   for(let i=-4;i<5;i++){
    c.beginPath();c.moveTo(0,-176);c.bezierCurveTo(i*11,-101,i*66,14,0,146);c.lineWidth=i===-2?10:3;c.strokeStyle='#ffedb471';c.stroke()
    line(0,145,i*10,192+12*sin(i),3,'#f4d899')
   }
   c.restore()
  }
 }else if(j<16){
  const round=j===14||j===13&&V
  for(let n=0;n<11;n++)hoja(214*sin(n*4),266*cos(n*4),n,246,76,n,'basil')
  for(let k of [-1,1,0]){
   c.save();c.translate(k*205,-239+(k+1)*42);c.rotate(k*-.18+.17)
   const W=round?1.21:j===15?V?.73:1.18:V?.54:.7,H=round?.73:j===15?1.05:1.16
   c.scale(W,H)
   const shade=k===1&&j<15?'#8da42c':col
   const path=round?'M0 22C-148 -23 -159 163 -98 267Q-25 348 54 303C137 296 170 4 0 22Z':j===15?'M0 24C-85 13 -65 134 -131 262C-199 434 89 501 118 336C153 221 84 18 0 24Z':'M0 14C-167 9 -15 316 -109 446C79 356 151 13 0 14Z'
   curva(path,shade)
   c.save();c.clip(new Path2D(path));curva('M23 0Q85 222 -103 473L245 474L253 1Z','#280b303c')
   leaf(-48,138,14,76,.15,'#fff6d76a');leaf(-56,231,8,18,.2,'#fff6d75c');c.restore()
   line(0,22,20,-66,16,'#739335')
   curva('M0 -5L101 70L41 53L12 110L-30 54L-89 76Z','#416427')
   c.restore()
  }
 }else{
  for(let k=0;k<12;k++)hoja(267*sin(k),230*cos(k),k*2,255,96,k,'basil')
  for(let n of [-2,2,-1,1,0]){
   c.save();c.translate(n*145,-336+56*(n%3));c.rotate(.33+n*.086)
   const W=[.67,1.05,1.24,1.32][j-16],H=[1.18,1,1.05,.81][j-16]
   c.scale(W,H)
   const face=n===0||n===2,ink=face?'#b3ce62':col
   curva('M-6 0C141 41 183 479 15 598C42 464 -90 141 -6 0Z',ink)
   curva('M-6 0C144 40 159 467 15 598C104 433 110 158 -6 0Z','#4060279d')
   line(-6,0,-19,-46,8,'#a0ac4f')
   const count=[7,7,5,3][j-16]
   if(face)for(let k=0;k<count;k++){
    let u=(k+.55)/count,x=9+46*sin(u*PI),y=528*u+24,r=239/count
    let seed=j===19&&V?'#382d33':j===16?'#eacba2':j===18?'#cadb88':'#74a32c'
    leaf(x,y,Math.min(41,r),r,0,seed);leaf(x-11,y-r*.35,7,12,.6,'#fcffc677')
    if(j===18||j===16)leaf(x+16,y,4,r*.32,0,'#795439')
   }
   c.restore()
  }
 }
 c.restore()
}
