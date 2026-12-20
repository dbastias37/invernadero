import {T,group,box,cyl,ball,sign,wood,green,copper,pine,pi,ivory,iron,batch} from '../art.js'
import {house} from '../level.js'
import {pesos,medida,acabados,sombra} from './presupuesto.js'

const crema='#fff4d3',oro='#f6c872',tinta='#184138'
function rotulo(b,texto,x,y,size,color=crema,max=980){
 b.fillStyle=color;b.textAlign='center';b.textBaseline='middle';b.font='bold '+size+'px Arial'
 b.fillText(texto,x,y,max)
}
function pintar(objeto,dibujar){
 const map=objeto.material.map,c=map.image
 dibujar(c.getContext('2d'),c.width,c.height)
 map.needsUpdate=true
}
// La planta impresa y el contorno en el terreno comparten el ancho de obra.
function plano(b,w,h,p,confirmar){
 b.fillStyle='#174152';b.fillRect(0,0,w,h)
 const paso=31
 b.fillStyle='#295666'
 for(let i=0;i<w;i+=paso)b.fillRect(i,0,1,h)
 for(let j=0;j<h;j+=paso)b.fillRect(0,j,w,1)
 rotulo(b,p.fin?'Superficie máxima disponible':'AMPLIACIÓN  ·  '+p.numero+' / 4',w/2,58,57)
 const a=house.largoModuloX*paso,y=125,x=(w-p.largo*paso)/2
 const num=Math.round(p.largo/house.largoModuloX)
 for(let i=0;i<num;i++){
  b.fillStyle=i===num-1&&!p.fin?oro:'#a0c9b8'
  b.fillRect(x+i*a+2,y,a-4,house.fondoZ*paso)
 }
 b.fillStyle='#fff4d3'
 b.fillRect(x+9,y+83,p.largo*paso-18,131)
 rotulo(b,medida(p.largo)+' m   ×   9,60 m',w/2,y+118,48,tinta,p.largo*paso-38)
 rotulo(b,medida(p.area)+' m² de invernadero',w/2,y+178,38,tinta,p.largo*paso-38)
 rotulo(b,'Local completo   '+medida(p.total)+' m²',w/2,470,36)
 if(p.fin){rotulo(b,'OBRAS TERMINADAS',w/2,580,57,oro);return}
 rotulo(b,'+ '+medida(p.extra)+' m²     ·     '+pesos(p.precio),w/2,539,53,oro)
 const lineas=p.faltas.length?p.faltas:[confirmar?'Baja la palanca para contratar':'Estira la cinta hacia la derecha']
 lineas.forEach((t,i)=>rotulo(b,t,w/2,609+44*i,39))
}
export function proyecto(raiz){
 const g=group(raiz,0,1.51,8.34)
 g.name='Plano de ampliación'
 g.rotation.y=-pi/2
 box(g,wood(0x875537),0,0,0,1.42,1.16,.068,.027)
 for(const x of [-.64,.64]){
  box(g,pine,x,.41,-.03,.058,.84,.041)
  for(const y of [-.51,.51])ball(g,copper,x,y,.035,.016)
 }
 box(g,iron,0,-.478,.039,1.13,.035,.02)
 batch(g)
 const pagina=sign(g,-.026,.026,.035,1.218,.837,0,()=>{})
 const cinta=box(g,0xffbe49,0,-.478,.055,1,.033,.015)
 const palanca=group(g,.633,.004,.04)
 box(palanca,iron,0,0,.013,.037,.62,.021,.01)
 const pomo=box(palanca,copper,0,.267,.044,.097,.067,.092,.015)
 const suelo=new T.Group()
 raiz.add(suelo)
 const color=new T.LineBasicMaterial({color:0xffbf52})
 const volumen=new T.BoxGeometry(house.largoModuloX,house.alero,house.fondoZ)
 suelo.add(new T.LineSegments(new T.EdgesGeometry(volumen),color))
 const banda=new T.Mesh(new T.PlaneGeometry(house.largoModuloX,house.fondoZ),
  new T.MeshBasicMaterial({color:0xffc153,opacity:.45,transparent:true,depthWrite:false,side:T.DoubleSide}))
 banda.rotation.x=-pi/2;banda.position.y=-house.alero/2
 suelo.add(banda)
 suelo.visible=false
 let ultima=''
 return {g,suelo,actualizar(p,confirmar,avance){
  const firma=[p.numero,...p.faltas,confirmar].join('/')
  if(firma!==ultima){pintar(pagina,(b,w,h)=>plano(b,w,h,p,confirmar));ultima=firma}
  const longitud=.073+1.055*(confirmar?1:avance)
  cinta.scale.x=longitud;cinta.position.x=-.564+longitud/2
  pomo.position.y=.267-(confirmar?avance*.534:0)
  palanca.visible=cinta.visible=!p.fin
  suelo.visible=confirmar&&!p.fin
  suelo.position.set(g.position.x+.119+house.largoModuloX/2,house.alero/2,house.fondoZ/2)
 }}
}
// Muestras físicas de vidrio, una empuñadura bajo cada una y la cuerda del estor.
export function mando(raiz,i){
 const g=group(raiz,house.x+(i+.5)*house.largoModuloX,1.635,9.492)
 g.rotation.y=pi
 g.name='Techo y sombra · '+(i+1)
 box(g,wood(0x8c603d),0,0,0,.924,.532,.056,.024)
 box(g,green,0,0,.027,.882,.486,.01)
 for(const x of [-.423,.423])for(const y of [-.22,.22])ball(g,copper,x,y,.033,.009)
 box(g,copper,0,.442,-.012,.022,.73,.018)
 for(const j of [0,1]){
  const x=(j-1)*.286
  box(g,j?0xb9e3e1:0x8ead9d,x,-.123,.05,.214,.133,.032,.01)
  box(g,ivory,x,-.123,.067,.008,.138,.002).rotation.z=-.635
 }
 box(g,copper,.286,-.115,.036,.031,.166,.023)
 batch(g)
 const letrero=sign(g,0,.088,.034,.83,.242,0,()=>{})
 const tirador=cyl(g,0xe6ab59,.286,-.098,.078,.022,.115)
 tirador.rotation.z=pi/2
 const mangos=[-.286,0].map(x=>box(g,iron,x,-.158,.082,.177,.042,.028,.009))
 let vista=''
 return {g,actualizar(t,s,indice=-1,avance=0){
  const firma=t+'/'+s
  if(firma!==vista){
   pintar(letrero,(b,w,h)=>{
    b.fillStyle=tinta;b.fillRect(0,0,w,h)
    rotulo(b,'TRAMO  '+(i+1)+'    /    '+Math.round(t*100)+' %  DE LUZ',w/2,50,66,oro)
    const valores=[...acabados.slice(1).map(a=>t>=a.t?t===a.t?'Instalado':'—':pesos(a.precio)),s==null?pesos(sombra.precio):s?'− '+Math.round(s*100)+' %':'Recogida']
    ;['Restaurar','Alta','Sombra'].forEach((titulo,j)=>{
     const x=w/2+(j-1)*352
     rotulo(b,titulo,x,151,60,crema,300)
     rotulo(b,valores[j],x,236,54,oro,300)
    })
   })
   vista=firma
  }
  tirador.position.y=-.064-.113*(indice===2?avance:(s||0)/sombra.maxima)
  mangos.forEach((m,j)=>m.position.y=-.158+(indice===j?.076*avance:0))
 }}
}
