import {envolver} from './envoltorio.js'
import * as T from 'three'
import {caja,grupo,arco,verde,papel,laton,madera} from './taller.js'
import {azar,PI,tau,sin,cos} from './malla.js'
import {fichas} from './fichas.js'

function marca(ctx,x,y,t,ink){
 ctx.save();ctx.translate(x,y);ctx.scale(t,t)
 for(const [color,dx] of [['#6c8559',4],[ink,0]]){
  ctx.fillStyle=color
  let path=new Path2D('M-84 18 L-84 10 Q-43 -78 0 -15 Q48 -81 84 10 L84 18 Z M-53 6 Q-29 -30 -26 -2 Q-44 11 -53 6 M29 4 Q24 -21 55 -3 Q50 10 29 4')
  ctx.save();ctx.translate(dx,-dx)
  ctx.fill(path,'evenodd');ctx.restore()
 }
 // Letras dibujadas en unidades de imprenta con remates cortos.
 const letras={
  M:[30,'M0 27H8 M4 27V1L15 20L26 1V27 M22 27H30'],
  i:[9,'M1 27H8 M4 27V10H1 M4 2V3'],
  g:[19,'M15 12Q3 5 3 18Q3 31 15 24 M15 10V28Q13 38 3 33'],
  a:[18,'M3 13Q14 5 14 16V27H17 M14 18Q2 16 2 23Q2 31 14 24'],
  d:[19,'M15 13Q2 5 2 19Q2 32 15 24 M12 1H15V27H18'],
  e:[18,'M2 19H16Q15 6 6 11Q-1 15 3 24Q7 30 16 24'],
  o:[18,'M9 10C-1 10-1 27 9 27C19 27 19 10 9 10'],
  n:[19,'M0 10H3V27 M3 15Q14 4 15 16V27H18'],
  t:[13,'M1 10H11 M5 4V22Q5 29 12 25'],
  ' ':[7,'']
 }
 ctx.lineWidth=3.9;ctx.lineJoin='round';ctx.lineCap='square'
 for(let [dx,col] of [[2,'#70834d'],[0,ink]]){
  ctx.save();ctx.translate(-143+dx,26-dx);ctx.strokeStyle=col
  for(let ch of 'Miga de Monte'){
   let [ancho,d]=letras[ch]
   ctx.stroke(new Path2D(d));ctx.translate(ancho+4,0)
  }
  ctx.restore()
 }
 ctx.restore()
}
function dibujo(c,i,u,v,escala){
 c.save();c.translate(u,v);c.scale(escala,escala)
 function el(x,y,w,h,a,color){
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=color;c.fill()
 }
 for(let j=0;j<12;j++){
  let a=j*2.4
  if(i===0||i===4){
   let d=62-j*3
   el(cos(a)*d,sin(a)*d,74-j*3,30-j, a,['#557945','#87a35d','#b4c56e','#9db18c'][i===0?j%3:3-j%2])
  }else if(i===1)el(cos(a)*52,sin(a)*52,72,33,a,j%2?'#dc6024':'#ef9924')
  else if(i===2&&j<3)el(cos(a)*74,sin(a)*45,72,52,a,'#c28950')
  else if(i===3&&j<3){el(cos(a)*78,sin(a)*65,62,61,a,'#c7432f');el(cos(a)*78,sin(a)*65-46,33,9,.2,'#546938')}
  else if(i===5)for(let d=0;d<3;d++)el((j%2?11:-11)+d*73-79,(j>>1)*29-96+d*14,13,24,j%2?.55:-.55,j%2?'#695488':'#9f8cbd')
 }
 if(i===1)el(0,0,45,45,0,'#f7c542')
 c.restore()
}
// Impresión únicamente sobre papel o etiqueta. La planta siempre es geometría.
export function imprimir(g,o,w,h,z,yy,atras=false,extra=''){
 if(typeof document==='undefined')return
 const a=document.createElement('canvas');a.width=640;a.height=Math.min(1152,Math.ceil(640*h/w))
 const ctx=a.getContext('2d'),H=a.height,s=o.sku,e=fichas.find(e=>e.id===o.especie)
 const premium=o.linea==='seleccion',pat=/patrocinio|sustrato/.test(s)
 let ink=premium?'#f1d59b':pat?'#55301e':'#1e493b'
 ctx.fillStyle=premium?'#153f38':'#f7edcf';ctx.fillRect(0,0,640,H)
 ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.strokeRect(14,14,612,H-28)
 ctx.textAlign='center'
 function texto(str,Y,n,font='bold Georgia',color=ink){
  ctx.fillStyle=color;ctx.font=font.replace(' ',' '+n+'px ');ctx.fillText(str,320,Y,566)
 }
 if(e){
  texto(premium?'✧   S E L E C C I Ó N   ✧':'T E M P O R A D A',.11*H,28,'bold Arial')
  texto(e.nombre.split(' · ')[0],.229*H,64)
  texto(e.latin,.287*H,30,'italic Georgia')
  if(atras){
   texto(e.semillasPorSobre+' semillas',.46*H,39)
   texto(e.siembra,.56*H,32);texto('Porte de estudio · '+Math.round(e.porte*100)+' cm',.64*H,31)
   texto(['55–80','40–70','45–75','50–75','15–35','20–45','45–75'][e.i]+' % de reserva en juego',.71*H,31)
  }else{
   ctx.fillStyle=premium?'#f2e2b4':'#ebd7a8';ctx.beginPath();ctx.arc(320,H*.55,192,0,tau);ctx.fill()
   dibujo(ctx,e.i,320,H*.55,1.12)
   texto(e.semillasPorSobre+' UNIDADES',.84*H,23,'bold Arial')
  }
  texto('Rama y Clavo',H*.924,41)
 }else if(pat){
  marca(ctx,320,H*.149,Math.min(1.81,H/280),ink)
  texto(o.nombre.split(' · ').at(-1),.4*H,Math.min(59,H*.103))
  if(s==='patrocinio.furgon'){
   texto('SUSTRATOS',.77*H,42,'bold Arial')
  }else if(s.includes('patrocinio')){
   for(let j=0;j<3;j++){
    let x=52+j*185
    for(let i=0;i<4;i++){ctx.fillStyle=['#6a8749','#76492e','#ad7341','#c78e58'][i];ctx.fillRect(x,H*.48+i*75,162,74)}
    for(let i=0;i<55;i++){
     let t=azar(j,i)*140+10,p=H*.56+azar(i,j)*206
     ctx.fillStyle='#e5c58d';ctx.fillRect(x+t,p,6+j*3,4+j*2)
    }
    if(s==='patrocinio.drenaje'){
     ctx.strokeStyle='#84ded6';ctx.lineWidth=7
     for(let i=0;i<3;i++){
      const t=x+39+i*42,Y=H*(.604+.088*j)
      ctx.beginPath();ctx.moveTo(t,H*.49);ctx.lineTo(t,Y)
      ctx.lineTo(t-10,Y-11);ctx.moveTo(t,Y);ctx.lineTo(t+10,Y-11);ctx.stroke()
     }
     ctx.lineWidth=4
    }else for(let i=0;i<=j+1;i++){
     ctx.strokeStyle='#ffe5b3';ctx.beginPath();ctx.moveTo(x+80,H*.48)
     ctx.bezierCurveTo(x+20+i*29,H*.61,x+181-i*58,H*.7,x+i*35+12,H*.775);ctx.stroke()
    }
   }
   texto(s.endsWith('drenaje')?'El camino del agua':'Tres cortes · Un suelo vivo',H*.922,36)
  }else texto(o.nombre.split(' · ')[0],H*.79,Math.min(47,H*.132))
 }else if(s.startsWith('plantilla.')){
  for(let j=0;j<10;j++){
   ctx.fillStyle=j%2?'#23634b':'#eeb175'
   if(s.endsWith('botanica'))dibujo(ctx,j%6,146+j%2*305,(j>>1)*154+116,.52)
   else ctx.fillRect(26+j*59,28,59,s.endsWith('bicolor')?(j<5?H*.44:H*.89):H*.89)
  }
 }else if(s==='cata.nota'){
  texto('Abre por arriba,',H*.36,52,'italic Georgia');texto('por favor.',H*.57,52,'italic Georgia');texto('Cata',H*.81,42)
 }else{
  texto(extra||o.nombre,H*.33,Math.min(65,H*.176))
  if(H>410)dibujo(ctx,s.includes('guia')?0:s.includes('telefono')?4:1,320,H*.568,Math.min(H/780,1.16))
  texto(s==='telefono'?'Entregado en recepción':s.startsWith('sanidad.')?'USO SIMULADO':'S E G U N D A   H O J A',H*.89,Math.min(32,H*.114),'bold Arial')
 }
 for(let j=0;j<6200;j++){ctx.fillStyle=j%2?'#fde8ca14':'#4f261311';ctx.fillRect(azar(7,j)*640,azar(5,j)*H,2,2)}
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.82}))
 mesh.position.set(0,yy,z);if(atras)mesh.rotation.y=PI
 g.add(mesh)
}
// Arte de imprenta original. Impresión plana proyectada sobre el troquel de papel.
const cachePapel=new Map()
export function lamina(o,dorso){
 const key=o.sku+dorso
 if(cachePapel.has(key))return cachePapel.get(key)
 const e=fichas.find(x=>x.id===o.especie),i=e.i,p=o.linea==='seleccion'
 const a=document.createElement('canvas');a.width=800;a.height=1100
 const c=a.getContext('2d'),tinta=p?'#59234b':'#a72d1f',fondo=p?'#51203f':'#ffd244',blanco='#fffae7',verde='#113e2f'
 function caja(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function texto(s,Y,n,col=verde,font='bold',x=400,W=718){
  c.fillStyle=col;c.textAlign='center';c.font=font+' '+n+'px '+(font==='italic'?'Georgia':'Arial');c.fillText(s,x,Y,W)
 }
 function oval(x,y,w,h,a,col){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
 function linea(x,y,u,v,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function hoja(x,y,A,L,W,color,vena){
  c.save();c.translate(x,y);c.rotate(A);c.scale(L,W);c.fillStyle=color
  c.fill(new Path2D('M0 0Q.32 -1.9 1 0Q.42 1.9 0 0'));c.restore()
  c.save();c.translate(x,y);c.rotate(A);linea(0,0,.86*L,0,3,vena)
  for(let k=1;k<5;k++)for(let s of [-1,1])linea(L*k*.15,0,L*(k*.15+.15),s*W*.55,2,vena)
  c.restore()
 }
 const nombres=['LECHUGA','TAGETE','PAPA TPS','TOMATE','ECHEVERIA','LAVANDA','GIRASOL']
 const tipos=['De hoja','Francés','Semilla botánica','Cherry compacto','Elegans','Inglesa','Enano dorado']
 caja(0,0,800,1100,fondo)
 if(!dorso){
  const Y=p?72:227,H=p?947:775
  caja(26,Y-5,748,H+10,blanco)
  c.save();c.beginPath();c.rect(32,Y,736,H);c.clip()
  caja(32,Y,736,H,['#376735','#305438','#543526','#2c5328','#295346','#d0d6ae','#2e695a'][i])
  for(let k=0;k<57;k++){
   let x=azar(i,k)*880,y=Y+azar(k,i)*H
   hoja(x,y,k*2.4,110+azar(k,8)*260,30+azar(k,3)*71,['#326342','#698943','#8da74d','#3e7545'][k%4],'#b2c372')
  }
  c.translate(400,p?496:620)
  if(i===0||i===4){
   for(let j=0;j<42;j++){
    let d=395*(1-j/43)**.86,A=j*2.4
    c.save();c.rotate(A)
    if(i===0){
     c.translate(d*.96,0)
     for(let h=0;h<10;h++)oval(d*.28*cos(h*.63),d*.4*sin(h*.63),d*.24,d*.24,0,['#628629','#8eae32','#bdd458','#d4dc61'][j%4])
     hoja(-d*.94,0,0,d*1.31,d*.54,['#739a23','#a2c23c','#b9d751'][j%3],'#e0eb93')
    }else{
     oval(.86*d,0,.66*d,.31*d,0,'#d5947d');oval(.82*d,0,.64*d,.30*d,0,['#76a899','#aac6ad','#628f83'][j%3]);oval(.68*d,0,.46*d,.18*d,0,'#87b0a1')
    }
    c.restore()
   }
  }else if(i===1||i===6){
   for(let [x,y,s] of (i===1?[[-212,210,.64],[230,-224,.55],[12,-12,.78]]:[[0,0,1]])){
    c.save();c.translate(x,y);c.scale(s,s)
    for(let j=0;j<(i===1?78:46);j++){
     c.save();c.rotate(j*2.4)
     let l=i===1?405-j*4.1:389-j%2*46
     oval(.58*l,0,l*.49,l*(i===1?.23:.114),0,j%2?'#ffb210':'#ffda29')
     oval(.53*l,0,l*.34,l*(i===1?.165:.024),0,i===1?'#b13b10':'#f58913');c.restore()
    }
    if(i===6){oval(0,0,176,176,0,'#5f3219');for(let j=0;j<490;j++){let d=7.6*Math.sqrt(j);oval(d*cos(2.4*j),d*sin(2.4*j),6,7,j,j>395?'#ffad0b':j%3?'#311d13':'#965127')}}
    c.restore()
   }
  }else if(i===5){
   for(let k=-4;k<=4;k++){
    c.save();c.translate(k*52,470);c.rotate(k*.098)
    let h=690+145*cos(k*4);linea(0,0,0,-h,13,'#488144')
    for(let j=0;j<13;j++)for(let s of [-1,1])oval(s*19,-h+j*21,18,33,s*.61,['#674597','#8262b0','#ac88d6'][j%3])
    c.restore()
   }
  }else{
   for(let j=0;j<8;j++){
    let x=j?316*cos(j*.898):0,y=j?300*sin(j*.898):0
    if(i===2){
     oval(x,y,223,144,j*.68,'#ad682c');oval(x-10,y-12,207,135,j*.68,'#dea451')
     for(let k=0;k<29;k++)oval(x+99*cos(k*2),y+99*sin(k*3),k%5+2,3,k,'#9b5726')
    }else{
     oval(x,y,154,155,0,'#a92c13');oval(x-10,y-17,138,135,0,j%2?'#ef4122':'#dd3418')
     oval(x-68,y-61,17,33,.69,'#ffab68')
     for(let k=0;k<5;k++)hoja(x,y-96,k*1.256,83,18,'#2a622c','#78a234')
    }
   }
  }
  c.restore()
  if(p){
   caja(79,752,642,224,blanco);caja(86,759,628,210,fondo)
   texto(nombres[i],849,75,blanco);texto(tipos[i],922,50,blanco,'italic')
   caja(46,101,357,67,verde);texto('SEGUNDA HOJA',146,33,blanco,'bold',224)
   texto(e.semillasPorSobre+' semillas',1069,34,blanco)
  }else{
   caja(31,74,141,138,tinta);texto('SEGUNDA',129,26,blanco,'bold',101);texto('HOJA',176,39,blanco,'bold',101)
   texto(nombres[i],146,77,tinta,'bold',470,560);texto(tipos[i],201,43,verde,'italic',470)
   texto('TEMPORADA     /     '+e.semillasPorSobre+' SEMILLAS',1056,32,verde)
  }
 }else{
  caja(22,70,756,946,blanco)
  texto('SEGUNDA HOJA   /   '+(p?'SELECCIÓN':'TEMPORADA'),145,32,tinta)
  texto(nombres[i],251,73);texto(tipos[i],310,47,tinta,'italic');texto(e.latin,375,41,verde,'italic')
  for(let [j,[k,s]] of [['SIEMBRA',e.siembra],['DESARROLLO',e.madurez],['ETAPA FINAL',e.salida]].entries()){
   let y=421+j*147;caja(80,y,640,3,'#bcb899');texto(k,y+46,27,tinta);texto(s,y+102,38)
  }
  texto(e.semillasPorSobre+' semillas    /    SH–0'+(i+1),930,35)
  texto('MUESTRA DE ESTUDIO',983,26,tinta)
 }
 for(let j=0;j<75;j++)for(let yy of [6,1072])caja(8+j*10.5,yy,3,22,'#ffffff44')
 c.setLineDash([12,9]);linea(0,49,800,49,3,p?'#f2cad5':'#8f4d16')
 for(let j=0;j<9000;j++)caja(azar(1,j)*800,azar(4,j)*1100,2,2,j%2?'#fff6df15':'#5620040e')
 cachePapel.set(key,a);return a
}
export function sobre(g,o,f){
 let u=Math.min(1,Math.max(0,f.abertura??+(f.variante?.estadoEnvase==='abierto')))
 envolver(g,rev=>lamina(o,rev),u)
}
