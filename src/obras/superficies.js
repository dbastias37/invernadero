import {T,group,pi,texture,standard,geom,box,wood,ball,iron,batch,contact} from '../art.js'
import {cobertura} from './cobertura.js'
import {colores} from './modelos.js'

const ruido=semilla=>()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
function lienzo(w,h,dibujar){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 dibujar(c.getContext('2d'),w,h,ruido(654))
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
function tierra(b,w,h,r){
 const grad=b.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.5)
 grad.addColorStop(0,'#724624ac');grad.addColorStop(1,'#623c1a00')
 b.fillStyle=grad;b.fillRect(0,0,w,h)
 for(let i=0;i<750;i++){
  const a=r()*2*pi,d=Math.sqrt(r())*.49
  b.save();b.translate(w*(.5+d*Math.cos(a)),h*(.5+d*Math.sin(a)));b.rotate(r()*pi)
  if(i>712){
   b.fillStyle=['#a46027','#bf7824','#7c6a2b','#975123','#dc9f2c'][i%5]
   b.beginPath();b.ellipse(0,0,7+r()*6,3+r()*2,0,0,pi*2);b.fill()
   b.fillStyle='#4e2a17';b.fillRect(-8,0,20,.85)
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
  if(acabado===2){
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
function panel(g,tipo,id,ancho,alto,x,y,z,angulo,area){
 const m=cobertura(ancho,alto,area)
 const k=tipo==='suelo'?6:4,w=m.nx*k,h=m.ny*k
 const crudo=lienzo(w,h,({suelo:tierra,vidrio:polvo,pared:muro})[tipo])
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
 let fondo=crudo,base=null,seco=.8,humedo=0
 function estilo(tinte,acabado,previa){
  fondo=previa?lienzo(w,h,pigmento(...previa)):crudo
  base=lienzo(w,h,pigmento(tinte,acabado))
  seco=acabado===1?.36:.82;mat.roughness=seco
 }
 function refrescar(){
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
  const n=m.pasar(a,p,rx,ry)
  if(n>0){
   if(tipo==='pared')humedo=4
   refrescar()
  }
  return n
 }
 return {m,placa,tipo,id,ancho,alto,x,y,z,estilo,refrescar,pasar,paso}
}
export function superficies(g){
 const suelos=[[2.07,3.49],[3.66,6.94],[5.82,1.94]].map(([x,z],i)=>
  panel(g,'suelo','hojas'+i,1.4,1,x,.006,z,0,(u,v)=>((u-.7)/.7)**2+((v-.5)/.5)**2<=1))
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
   (x,y)=>s===1||x>1.93||y>.63)
  p.signo=s
  return p
 })
 return {suelos,vidrios,paredes,tablones}
}
