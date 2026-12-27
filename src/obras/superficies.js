import {rodillo} from './rodillo.js'
import {tapiz} from './tapiz.js'
import {T,group,pi,texture,standard,geom,box,wood,ball,iron,batch,contact} from '../art.js'
import {cobertura} from './cobertura.js'
import {colores} from './modelos.js'

const ruido=semilla=>()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
function lienzo(w,h,dibujar,semilla=654){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 dibujar(c.getContext('2d'),w,h,ruido(semilla))
 return c
}
function polvo(b,w,h,r){
 const grad=b.createLinearGradient(0,0,0,h)
 for(const [t,c] of [[0,'#594a39b0'],[.26,'#83705166'],[.75,'#72624e65'],[1,'#594a399e']])grad.addColorStop(t,c)
 b.fillStyle=grad;b.fillRect(0,0,w,h)
 for(let i=0;i<3100;i++){
  b.fillStyle=i%2?'#d8c2a328':'#332c1c26'
  b.fillRect(r()*w,r()*h,.5+r()*2,.8+r()**4*76)
 }
 for(let i=0;i<74;i++){
  b.beginPath();b.arc(r()*w,r()*h,2+r()**3*14,0,2*pi)
  b.lineWidth=1+r();b.strokeStyle='#e4daca33';b.stroke()
 }
}
// Polvo seco sin regueros ni cercos de agua en la puerta interior.
// Se conserva la máscara de limpieza de cada cara de las partidas anteriores.
function polvoInterior(b,w,h,r){
 const velo=b.createLinearGradient(0,0,0,h)
 for(const [t,c] of [[0,'#b39d735e'],[.22,'#bca57d23'],[.76,'#bca57d1f'],[1,'#93795462']])velo.addColorStop(t,c)
 b.fillStyle=velo;b.fillRect(0,0,w,h)
 for(let i=0;i<1600;i++){
  b.fillStyle=i%2?'#e7d5ab36':'#57462d28'
  b.fillRect(r()*w,r()*h,r()*1.8,r()*1.5)
 }
}
function tierra(b,w,h,r){
 // Un velo de tierra y hojas dispersas hasta los bordes de cada sector.
 b.fillStyle='#69422452';b.fillRect(0,0,w,h)
 for(let i=0;i<2400;i++){
  b.save();b.translate(r()*w,r()*h);b.rotate(r()*2*pi)
  if(i>2340){
   b.fillStyle=['#a46027','#bf7824','#7c6a2b','#975123','#dc9f2c'][i%5]
   const l=10+r()*11
   b.beginPath();b.moveTo(-l,0);b.quadraticCurveTo(-2,-.92*l,l,0)
   b.quadraticCurveTo(2,.82*l,-l,0);b.fill()
   b.fillStyle='#56381e';b.fillRect(-l-4,0,l*1.8,1.1)
  }else{
   b.fillStyle=i%2?'#59321cb3':'#352116c4'
   b.fillRect(0,0,r()*5,r()*4)
  }
  b.restore()
 }
}
function muro(b,w,h,r){
 b.fillStyle='#d2bf9e';b.fillRect(0,0,w,h)
 for(let j=0;j<440;j++){
  const x=r()*w,y=r()*h,rad=r()*36+2
  const g=b.createRadialGradient(x,y,0,x,y,rad)
  g.addColorStop(0,'#4d402b27');g.addColorStop(1,'#775c3700')
  b.fillStyle=g;b.fillRect(x-rad,y-rad,rad*2,rad*2)
 }
 for(let j=0;j<1350;j++){
  b.fillStyle=j%2?'#54371b2e':'#fff6cf56'
  b.fillRect(r()*w,j%3?r()**5*h:h-r()**6*h,1+r()**3*6,1+r()**3*14)
 }
 for(let i=0;i<4;i++){
  b.fillStyle='#ddcfb0';b.fillRect(w*(.1+i*.24),h*.32,h*.5,h*.39)
 }
}
function pigmento(tinte,acabado){
 return (b,w,h,r)=>{
  b.fillStyle=colores[tinte][1];b.fillRect(0,0,w,h)
  if(acabado>=4)tapiz(b,w,h,colores[tinte][1],acabado,r)
  else if(acabado===2){
   b.fillStyle='#ffeed13d'
   for(let x=0;x<w;x+=38)b.fillRect(x,0,16,h)
  }else if(acabado===3){
   b.fillStyle=b.strokeStyle='#2a553e42'
   for(let j=0;j<3;j++)for(let x=12+j%2*36;x<w;x+=72){
    b.save();b.translate(x,(j+.75)*h/3);b.rotate(.46)
    b.beginPath();b.moveTo(0,0);b.lineTo(0,-34);b.stroke()
    for(let k=0;k<5;k++){
     const s=k%2?1:-1
     b.beginPath();b.ellipse(s*4,-6-k*6,3,7,s*.72,0,pi*2);b.fill()
    }
    b.restore()
   }
  }
  for(let j=0;j<12500;j++){
   b.fillStyle=j%2?'#ffffff14':'#0000000c';b.fillRect(r()*w,r()*h,1,r()*4)
  }
 }
}
// Cada máscara se dibuja sobre su plano. Paredes, vidrios y piso usan el
// mismo camino en metros pero conservan estados, pinceles y texturas propios.
function panel(g,tipo,id,ancho,alto,x,y,z,angulo,area,suciedad=polvo){
 const m=cobertura(ancho,alto,area,32,tipo==='suelo'?90:tipo==='pared'?96:98,tipo==='pared')
 const k=tipo==='suelo'?6:4,w=m.nx*k,h=m.ny*k
 const crudo=lienzo(w,h,({suelo:tierra,vidrio:suciedad,pared:muro})[tipo],654+Math.round(100*x+37*z))
 const mapa=texture(w,h,b=>b.drawImage(crudo,0,0))
 mapa.wrapS=mapa.wrapT=T.ClampToEdgeWrapping
 mapa.generateMipmaps=false;mapa.minFilter=T.LinearFilter
 const b=mapa.image.getContext('2d')
 const mat=standard(0xffffff,{map:mapa,transparent:tipo!=='pared',depthWrite:tipo==='pared'})
 const placa=geom(g,new T.PlaneGeometry(ancho,alto),mat,x,y,z)
 placa.castShadow=false
 if(tipo==='suelo')placa.rotation.x=-pi/2
 else placa.rotation.y=angulo
 if(tipo==='vidrio'){
  const reves=placa.clone()
  reves.material=mat.clone()
  reves.material.side=T.BackSide;reves.material.opacity=.53
  placa.add(reves);reves.position.set(0,0,0);reves.rotation.set(0,0,0)
  reves.raycast=()=>{}
  placa.renderOrder=2;reves.renderOrder=1
 }
 let rociado=false
 function mojar(activo){
  if(tipo!=='vidrio'||rociado===activo)return
  rociado=activo
  fondo=activo?lienzo(w,h,(c,w,h,r)=>{
   c.drawImage(crudo,0,0)
   c.fillStyle='#b9e8fb19';c.fillRect(0,0,w,h)
   for(let j=0;j<w*h/490;j++){
    const u=r()*w,v=r()*h,radio=.44+1.22*r()
    c.fillStyle='#29495462';c.beginPath()
    c.ellipse(u,v,radio,radio*(1+.75*r()),0,0,2*pi);c.fill()
    c.fillStyle='#efffffab';c.fillRect(u-radio*.62,v-radio*.82,radio,radio*.86)
   }
  },797):crudo
  refrescar()
 }
 let aplicar=null,fondo=crudo,base=null,seco=.8,humedo=0
 function estilo(tinte,acabado,previa){
  aplicar=null;humedo=0
  fondo=previa?lienzo(w,h,pigmento(...previa)):crudo
  base=lienzo(w,h,pigmento(tinte,acabado))
  seco=acabado===1?.36:.82;mat.roughness=seco
 }
 function refrescar(a,p,rx,ry){
  if(base&&!m.lista()){
   aplicar??=rodillo(b,m,k,fondo,base)
   aplicar(a,p,rx,ry,w/ancho,h/alto)
   mapa.needsUpdate=true
   return
  }
  aplicar=null
  placa.visible=tipo==='pared'||!m.lista()
  if(!placa.visible)return
  b.clearRect(0,0,w,h)
  if(m.lista()){if(base)b.drawImage(base,0,0);mapa.needsUpdate=true;return}
  b.drawImage(fondo,0,0)
  b.save();b.beginPath()
  for(let j=0;j<m.ny;j++){
   for(let i=0;i<m.nx;){
    const inicio=i
    while(i<m.nx&&m.mascara[j*m.nx+i])i++
    if(i>inicio)b.rect(inicio*k,j*k,(i-inicio)*k,k)
    i++
   }
  }
  b.clip()
  if(base)b.drawImage(base,0,0)
  else b.clearRect(0,0,w,h)
  b.restore();mapa.needsUpdate=true
 }
 function paso(dt){
  if(humedo<=0)return
  humedo=Math.max(0,humedo-dt)
  mat.roughness=seco-(seco-.17)*humedo/4
 }
 function pasar(a,p,rx,ry){
  const revision=m.revision,n=m.pasar(a,p,rx,ry)
  if(n>0||revision!==m.revision){
   if(tipo==='pared')humedo=4
   refrescar(a,p,rx,ry)
  }
  return n
 }
 return {m,placa,tipo,id,ancho,alto,x,y,z,estilo,refrescar,pasar,paso,mojar}
}
export function superficies(g,building){
 const suelos=[]
 const sector=(id,nombre,x1,x2,z1,z2,area)=>{
  const p=panel(g,'suelo',id,x2-x1,z2-z1,(x1+x2)/2,.009,(z1+z2)/2,0,area)
  p.nombre=nombre;p.fuera=x2<0
  suelos.push(p)
 }
 sector('isla','bajo la isla central',1.1,4.96,.94,3.5)
 sector('entrada','junto a la entrada',.24,4.96,3.5,6.26)
 sector('greda','junto a la greda',1.1,4.96,6.26,8.97)
 sector('estantes','junto a las repisas',4.96,8.18,.94,3.5)
 // Descontar solo el zócalo del mostrador original.
 sector('cajaSuelo','alrededor del mostrador',4.96,8.18,3.5,6.26,(u,v)=>u<1.32||u>2.1||v>2.74)
 sector('taller','frente al taller',4.96,8.18,6.26,8.32)
 for(const [i,nombre] of ['primera vitrina','entrada','segunda vitrina'].entries())
  sector('calle'+i,'en la vereda · '+nombre,-4.38,-.42,.21+i*3.06,3.27+i*3.06)
 const vidrios=[],tablones=[]
 for(const [i,z] of [1.94,7.66].entries()){
  const f=group(g,-.151,0,z)
  for(let j=0;j<2;j++){
   const t=group(f,-.026*j,.77+j*.409,0)
   t.rotation.x=(i?1:-1)*(j?.105:-.063)
   box(t,wood(j?0xab7851:0x86644d),0,0,0,.045,.175,3.23,.006)
   for(const s of [-1,1])for(const h of [-.052,.052])for(const a of [-1,1])ball(t,iron,a*.023,h,s*1.5,.014)
  }
  tablones.push(batch(f))
  for(const s of [1,-1]){
   const p=panel(g,'vidrio','vidrio'+i+(s===1?'I':'V'),2.94,1.95,s*.045,1.427,z,s*pi/2)
   p.indice=i;p.lado=s===1?'Interior':'Vereda'
   vidrios.push(p)
  }
 }
 const paredes=[1,-1].map((s,i)=>{
  const p=panel(g,'pared','pared'+i,8.184,1.855,4.2,1.961,s===1?.018:9.582,s===1?0:pi,
   (x,y)=>s===1||x<.35||x>1.64||y<.68)
  p.signo=s
  return p
 })
 // Las dos caras siguen la bisagra, incluso a medio abrir.
 for(const [i,{leaf,door,w}] of building.leaves.entries()){
  for(const s of [1,-1]){
   const p=panel(leaf,'vidrio','puerta'+i+(s>0?'I':'V'),w-.162,1.966,s*.013,1.304,0,s*pi/2,undefined,door==='servicio'?polvoInterior:polvo)
   p.puerta=door;p.placa.raycast=()=>{};p.placa.visible=false
   p.lado=door==='calle'?(s>0?'Salón':'Vereda'):(s>0?'Invernadero':'Salón')
   p.nombre=(door==='calle'?'Puerta '+(i+1):'Puerta de servicio')+' · '+p.lado
   vidrios.push(p)
  }
 }
 for(const [i,z] of [.2,3.68,5.92,9.4].entries()){
  const p=panel(g,'pared','pilar'+i,.28,1.91,-.21,1.35,z,-pi/2)
  p.pilar=true;p.nombre='Pilar '+(i+1)
  paredes.push(p)
 }
 return {suelos,vidrios,paredes,tablones}
}
