import {rotular} from '../idioma/impresion.js'
import {T,pi,texture,group,geom,box,cyl,ball,beam,tube,ring,batch,wood,sign,standard,iron,green,pine,metal} from '../art.js'

const dorado=0xe5bb72,bronce=0x915134
function ruido(semilla){
 return ()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
}
export function pintura(base,envejecida){
 const azar=ruido(118)
 const map=texture(1024,160,(ctx,w,h)=>{
  const luz=ctx.createLinearGradient(0,0,0,h)
  luz.addColorStop(0,'#998b77')
  luz.addColorStop(.16,'#f4f0db')
  luz.addColorStop(.8,'#fffdec')
  luz.addColorStop(1,'#bdb4a2')
  ctx.fillStyle=luz;ctx.fillRect(0,0,w,h)
  for(let j=0;j<720;j++){
   const x=azar()*w,y=azar()*h
   ctx.fillStyle=j%3?'#42362a17':'#fff4d923'
   ctx.fillRect(x,y,2+azar()*120,.16+azar()*1.5)
  }
  if(envejecida){
   for(let j=0;j<1100;j++){
    const x=azar()*w,y=(j%2?1:-1)*(azar()**3)*h+(j%2?0:h)
    ctx.fillStyle=j%7?'#201b1142':'#ede0b7a3'
    ctx.fillRect(x,y,.37+azar()*.95,2+azar()*9)
    ctx.fillRect(x,y,1+azar()*8,.3+azar()*1.1)
   }
  }
 })
 return standard(base,{map,bumpMap:map,bumpScale:.007,roughness:envejecida?.95:.69})
}
const patina=metal(0x4b4136,.46,.4),cobre=metal(0xb66f40),laton=metal(0xf1bb6a)
export function farol(g,z,vidrio){
 const brazo=group(g,-.22,2.253,z)
 box(brazo,cobre,0,0,0,.054,.31,.106,.015)
 tube(brazo,patina,[[0,0,0],[-.1,.19,0],[-.32,.21,0],[-.368,.12,0]],.019,14)
 tube(brazo,cobre,[[0,-.09,0],[-.12,-.004,0],[-.2,.088,0],[-.153,.135,0],[-.13,.095,0]],.009,14)
 const f=group(brazo,-.368,0,0)
 cyl(f,patina,0,.082,0,.038,.11,.172,6)
 cyl(f,laton,0,.132,0,.041,.023,.046,12)
 cyl(f,patina,0,-.4,0,.134,.072,.04,6)
 cyl(f,laton,0,-.44,0,.047,.016,.038,12)
 ball(f,cobre,0,-.474,0,.028,.041,.028,12)
 // Una cara del hexágono mira a la vereda. Las seis varillas unen
 // los vértices de las tapas, dejando libre la vista del filamento.
 for(const y of [-.35,.013]){
  cyl(f,cobre,0,y,0,.152,.032,.152,6)
  cyl(f,laton,0,y+.003,0,.155,.005,.155,6)
  cyl(f,patina,0,y,0,.14,.046,.14,6)
 }
 for(const y of [-.326,-.011]){
  cyl(f,cobre,0,y,0,.118,.005,.118,6)
  ring(f,laton,0,y,0,.085,.004,24)
 }
 for(let i=0;i<6;i++){
  const x=.134*Math.sin(i*pi/3),z=.134*Math.cos(i*pi/3)
  cyl(f,patina,x,-.168,z,.0085,.35,.0085,8)
  for(const y of [-.313,-.024])cyl(f,laton,x,y,z,.011,.025,.011,8)
 }
 geom(f,new T.CylinderGeometry(.133,.133,.328,6,1,true),vidrio,0,-.168,0).renderOrder=2
}
function fronton(g){
 const h=group(g,-.26,3.58,4.8)
 box(h,green,0,-.182,0,.114,.312,2.14,.04)
 // Frontón de madera torneada y arco de latón sobre el umbral.
 cyl(h,green,0,0,0,.424,.128,.424,40).rotation.z=pi/2
 ring(h,dorado,-.074,0,0,.374,.018,40).rotation.set(0,-pi/2,0)
 cyl(h,pine,0,0,0,.332,.16,.332,40).rotation.z=pi/2
 for(let i=0;i<8;i++){
  const a=i*pi/4
  ball(h,dorado,-.091,.168*Math.cos(a),.168*Math.sin(a),.028,.115,.053,9).rotation.x=a
 }
 ball(h,0xffd479,-.134,0,0,.065,.083,.083,10)
 for(let s of [-1,1]){
  tube(h,green,[[0,-.239,1.69*s],[0,-.017,1.08*s],[0,.089,.65*s],[0,.31,.273*s]],.088,14)
  tube(h,dorado,[[-.092,-.234,1.66*s],[-.092,-.014,1.08*s],[-.092,.089,.65*s],[-.092,.31,.273*s]],.015,14)
  for(let j=0;j<4;j++)ball(h,j%2?pine:green,0,-.207+j*.046,s*(1.67+j*.135),.053,.144,.048,9).rotation.x=s*.89
 }
}
export function carpinteria(scene){
 const g=group(scene)
 for(let z of [.2,3.68,5.92,9.4]){
  for(let s of [-1,1])box(g,dorado,-.214,1.28,z+s*.095,.018,1.84,.014)
  for(let y of [.347,2.339])box(g,dorado,-.217,y,z,.046,.032,.394,.006)
  for(let y of [.56,.68,.8])box(g,0xdaae66,-.224,y,z,.025,.067,.067,.006).rotation.x=pi/4
 }
 for(let z of [1.94,7.66]){
  // Jardineras integradas al zócalo de cada paño.
  box(g,wood(0x9d613b),-.198,.227,z,.282,.223,2.754,.017)
  box(g,0x4b3322,-.186,.343,z,.24,.03,2.736)
  for(let y of [.143,.33])box(g,green,-.201,y,z,.311,.048,2.798,.012)
  for(let s of [-1,1])for(let t of [.48,1.238]){
   box(g,bronce,-.35,.239,z+t*s,.018,.236,.047)
   for(let y of [.18,.282])ball(g,dorado,-.357,y,z+t*s,.009,.011,.011,7)
  }
 }
 for(let j=0;j<73;j++)box(g,0x3c6856,-.198,3.247,.045+j*.132,.152,.118,.081)
 for(let y of [3.19,3.302])box(g,dorado,-.316,y,4.8,.019,.014,9.66)
 fronton(g)
 batch(g)
}
export function antigua(scene,building){
 const g=group(scene),azar=ruido(63)
 box(g,pintura(0x556e56,true),-.21,2.847,4.8,.013,.619,9.575)
 const polvo=texture(512,384,(ctx,w,h)=>{
  ctx.fillStyle='#5549329e';ctx.fillRect(0,0,w,h)
  const optica=ctx.createLinearGradient(0,0,0,h)
  for(let [f,c] of [[0,'#373827f5'],[.42,'#6f73601f'],[.78,'#513e2613'],[1,'#574839de']])optica.addColorStop(f,c)
  ctx.fillStyle=optica;ctx.fillRect(0,0,w,h)
  for(let j=0;j<3000;j++){
   ctx.fillStyle=j%2?'#d9c7b023':'#2519131a'
   ctx.fillRect(azar()*w,azar()*h,.65+azar()*3,1+azar()**4*82)
  }
  ctx.strokeStyle='#fff3da59';ctx.lineWidth=.8
  for(let lado of [-1,1]){
   ctx.save();ctx.translate(lado===1?0:w,0);ctx.scale(lado,1)
   for(let j=0;j<7;j++){
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(j*.263)*112,Math.sin(j*.263)*112);ctx.stroke()
   }
   for(let i=1;i<8;i++){
    ctx.beginPath()
    for(let j=0;j<=6;j++){
     const d=(i*2+i*i)*1.52+azar()*3
     ctx.lineTo(Math.cos(j*.263)*d,Math.sin(j*.263)*d)
    }
    ctx.stroke()
   }
   ctx.restore()
  }
 })
 const velo=standard(0xf3f3eb,{map:polvo,transparent:true,side:T.DoubleSide,depthWrite:false})
 const cristales=[]
 // La suciedad acompaña a las hojas al abrirlas y nunca intercepta la mirada.
 for(const {door,leaf,w} of building.leaves){
  if(door!=='calle')continue
  const suciedad=geom(leaf,new T.PlaneGeometry(w-.162,1.967),velo,-.012,1.304,0)
  suciedad.rotation.y=-pi/2
  suciedad.raycast=()=>{}
  cristales.push(suciedad)
 }
 const vieja=wood(0x995d42),gris=wood(0x8b785e)
 for(let z of [1.94,7.66]){
  const pane=geom(g,new T.PlaneGeometry(2.946,1.964),velo,-.046,1.437,z)
  pane.rotation.y=-pi/2
  const s=z<4?-1:1
  for(let [i,[y,a]] of [[.79,.074],[1.16,-.11],[1.28,.326]].entries()){
   const tabla=group(g,-.123-i*.048,y,z);tabla.rotation.x=a*s
   const largo=3.18+azar()*.099
   box(tabla,i===2?gris:vieja,0,0,0,.045,.191,largo,.003)
   for(let k of [-1,1]){
    for(const yy of [-.047,.047])ball(tabla,iron,-.026,yy,k*(largo*.5-.106),.015,.02,.02,7)
    for(let t=0;t<4;t++)box(tabla,0x5a3f29,-.0235,k*azar()*.076,k*1.48,.003,.006,.15+azar()*.12)
   }
  }
 }
 batch(g)
 return {g,cristales}
}
export function aviso(scene){
 const g=group(scene,-.105,2.026,7.66)
 for(let s of [-1,1])beam(g,bronce,[0,0,s*.325],[0,-.233,s*.309],.012)
 box(g,wood(0x885431),0,-.356,0,.093,.356,1.018,.03)
 for(let x of [-.048,.048])box(g,dorado,x,-.356,0,.014,.317,.976,.007)
 batch(g)
 const estados=['Cerrado','Abierto','Solo retiros'].map((texto,i)=>{
  const grupo=group(g)
  const frente=sign(grupo,-.061,-.356,0,.947,.291,-pi/2,(b,w,h)=>{
   b.fillStyle=i?'#164e40':'#7e3831';b.fillRect(0,0,w,h)
   b.strokeStyle='#f8dba5';b.lineWidth=6;b.strokeRect(15,15,w-30,h-30)
   b.fillStyle='#fff4d6';b.textAlign='center';b.textBaseline='middle'
   b.font='bold italic 194px JardinHoja, Georgia, serif';b.fillText(rotular(texto),w/2,h*.53,w*.86)
  })
  const reverso=frente.clone()
  reverso.position.x=.061;reverso.rotation.y=pi/2
  grupo.add(reverso)
  return grupo
 })
 return {g,estados}
}

// La tarima comparte el roble de la carpintería a una escala más ancha.
// La ranura de 2 mm queda dentro de la tabla. Se conserva el plano de apoyo.
const pisos=new Map()
export function tabla(g,tono,x,z,largo){
 if(!pisos.has(tono)){
  const mat=wood(tono)
  mat.normalScale.setScalar(.63);mat.roughness=.65;mat.vertexColors=true
  pisos.set(tono,mat)
 }
 const geo=new T.PlaneGeometry(1,1,3,3)
 const {position,uv}=geo.attributes,colores=new Float32Array(position.count*3)
 const u=(x*12.71+z*8.32)%1,v=(x*6.33+z*5.87)%1
 for(let i=0;i<position.count;i++){
  const a=position.getX(i),b=position.getY(i)
  const canto=Math.abs(a)>.4||Math.abs(b)>.4
  const dx=Math.sign(a)*(largo*.5-(Math.abs(a)>.4?.001:.004))
  const dz=Math.sign(b)*(Math.abs(b)>.4?.099:.0965)
  position.setXYZ(i,dx,dz,canto?-.002:0)
  uv.setXY(i,u+dx/3.08,v+dz/.74)
  colores.fill(canto?.64:1,i*3,i*3+3)
 }
 geo.setAttribute('color',new T.BufferAttribute(colores,3))
 geo.rotateX(-pi/2)
 geom(g,geo,pisos.get(tono),x,0,z)
}
export const lona=texture(192,192,(b,w,h)=>{
 const luz=b.createLinearGradient(0,0,w,0)
 luz.addColorStop(0,'#a69a87');luz.addColorStop(.05,'#eadecf')
 luz.addColorStop(.5,'#fffefa');luz.addColorStop(.96,'#f2ebda');luz.addColorStop(1,'#bca993')
 b.fillStyle=luz;b.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=3){
  b.fillStyle='#97785d24';b.fillRect(i,0,1,h)
  b.fillStyle='#fffdf633';b.fillRect(0,i,w,1)
 }
 for(let i=0;i<h;i+=11){
  b.fillStyle='#fdf2da9c';b.fillRect(4,i,1.8,6);b.fillRect(w-6,i,1.8,6)
 }
})
