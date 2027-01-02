import {Color,Vector3} from 'three'
import {calcularNormales,cuadriculas,zonasPoda} from '../estudio/malla.js'
import {dano,nivelFoliar} from './estado.js'

const pajizo=new Color(0xe9bb37),ocre=new Color(0xb16b28),cafe=new Color(0x68351e)
const seco=new Color(0xc69659),borde=new Color(0x815130),c=new Color(),base=new Vector3()

// La distancia desde la inserción mantiene unida la nervadura al limbo.
// El borde se deshidrata antes que el centro. La base queda fija.
function marchitar(geo,{ini,fin},grado){
 const {position:a,color}=geo.attributes
 base.fromBufferAttribute(a,ini)
 const x=base.x,y=base.y,z=base.z
 let radio2=0
 for(let i=ini;i<fin;i++)radio2=Math.max(radio2,(a.getX(i)-x)**2+(a.getY(i)-y)**2+(a.getZ(i)-z)**2)
 if(!radio2)return
 const radio=Math.sqrt(radio2)
 for(let i=ini;i<fin;i++){
  const dx=a.getX(i)-x,dy=a.getY(i)-y,dz=a.getZ(i)-z
  const u=Math.sqrt(dx*dx+dy*dy+dz*dz)/radio
  const r=Math.sin((dx*29+dy*11+dz*17)/radio)*Math.sin((dz*42-dx*17)/radio)
  const t=Math.min(1,Math.max(0,u+.11*r))
  c.fromBufferAttribute(color,i)
  // Preservar la diferencia de luz entre nervaduras, haz y envés.
  const luz=.68+.49*Math.min(1,c.g*2.2)+.11*r
  if(grado===1)c.lerp(pajizo,.16+.81*t)
  else if(grado===2)c.lerp(ocre,.26+.62*t).lerp(cafe,Math.min(1,Math.max(0,3*t-1.19)))
  else c.lerp(seco,.95).lerp(borde,t*t*.8)
  color.setXYZ(i,c.r*luz,c.g*luz,c.b*luz)
  if(grado>1){
   // En la lechuga cada hoja marchita sigue en su estrato de la roseta.
   const caida=u*u*(grado===3?.21:.07)
   if(geo.userData.lechuga){
    a.setY(i,y+dy-Math.min(radio*caida,.045*Math.hypot(dx,dz)))
    continue
   }
   a.setXYZ(i,x+dx*(1-caida*.62),y+dy-radio*caida,z+dz*(1-caida*.62))
  }
 }
}

// Solo se quitan índices. Los vértices de referencia siguen determinando
// la escala del recipiente y los intervalos de la cosecha y del crecimiento.
function retirar(obj,marcas){
 const geo=obj.geometry,ix=geo.index.array,tramos=obj.userData.tramos
 const quedan=[],bandas=cuadriculas.get(geo)
 if(bandas?.some(b=>b.simplificar))bandas.retirados=marcas
 let j=0
 for(let i=0;i<ix.length;i+=3){
  if(tramos&&i===tramos[j]?.cara*3)tramos[j].cara=quedan.length/3
  if(!marcas[ix[i]]&&!marcas[ix[i+1]]&&!marcas[ix[i+2]])quedan.push(ix[i],ix[i+1],ix[i+2])
  if(tramos&&i+3===tramos[j]?.hasta*3)tramos[j++].hasta=quedan.length/3
 }
 geo.setIndex(quedan)
}

export function aplicarPoda(raiz,p){
 const nivel=nivelFoliar(p),cortes=p.hojasCortadas
 if(!nivel&&!p.hojasAfectadas&&!cortes?.length)return
 const fuera=new Set(cortes)
 raiz.traverse(obj=>{
  const geo=obj.geometry,zonas=zonasPoda.get(geo)
  if(!zonas)return
  let marcas,deformada=false
  for(const z of zonas){
   if(fuera.has(z.id)){
    marcas??=new Uint8Array(geo.attributes.position.count)
    marcas.fill(1,z.ini,z.fin)
   }
   // También deformar los vértices de referencia de una hoja retirada.
   // Devolverlos a su posición sana cambiaría el diámetro de toda la copa.
   if(nivel||p.hojasAfectadas){
    const grado=dano(p,z.id,z.tipo,nivel)
    if(grado)marchitar(geo,z,grado)
    if(grado>=2)deformada=true
   }
  }
  if(marcas)retirar(obj,marcas)
  if(deformada)calcularNormales(geo)
 })
}

// Algunas ramas cruzan la malla del tallo y la del órgano reproductor.
// Se iluminan y retiran juntas, sin desarmar el lote en cientos de objetos.
export function zonasVisibles(raiz,p){
 const todas=new Map(),fuera=new Set(p.hojasCortadas),nivel=nivelFoliar(p)
 raiz.traverse(obj=>{
  for(const z of zonasPoda.get(obj.geometry)||[]){
   if(fuera.has(z.id))continue
   if(!todas.has(z.id))todas.set(z.id,{id:z.id,tipo:z.tipo,grado:dano(p,z.id,z.tipo,nivel),partes:[]})
   todas.get(z.id).partes.push({obj,ini:z.ini,fin:z.fin})
  }
 })
 return todas
}
