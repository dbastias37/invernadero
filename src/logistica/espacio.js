import nivel from '../../Invernadero_Nivel.json' with {type:'json'}
import {rect,overlap,touches} from '../physics.js'
import {exigir,local,natural,valores,lugar} from './base.js'

export function edificio(modulos=0) {
  const h=nivel.invernadero, testeroMm=10*(h.x+h.anchoXinicial+modulos*h.largoModuloX)
  return {modulos,testeroMm,panosLaterales:h.modulosIniciales+modulos,panosTestero:h.panosTestero,
    areaTotalM2:testeroMm*9.6/1000,areaCultivoM2:(testeroMm-8400)*9.6/1000}
}
export function superficie(tipo,ancho,fondo,trasera=false) {
  const repisa=tipo==='repisa'
  const alturas=repisa?(trasera?[205,720,1235]:[210,650,1090,1530]):[tipo==='mesa'?850:760]
  return alturas.map((yMm,i)=>({yMm,ancho:ancho-(repisa?180:0),fondo:fondo-(repisa?102:0),
    libre:alturas[i+1]?alturas[i+1]-yMm-80:1240}))
}
export function fundar(e) {
  const objetos=e.logistica.objetos
  for (const m of nivel.mobiliario.filter(m=>['inicial','recuperable'].includes(m.estado))) {
    const n=m.id==='repisa-frontal'?4:1
    for(let i=0;i<n;i++) {
      const id=(e.sede==='segunda-hoja'?'':e.sede+'.')+m.id+(n>1?'-'+i:'')
      const w=m.anchoX*10/n-(n>1?12:0), d=m.fondoZ*10
      const baldas=superficie(m.tipo,w,d)
      objetos[id]={id,sku:'local.'+m.tipo,tipo:'mueble',fijo:m.estado==='inicial'||m.tipo==='caja',
        baldas:m.tipo==='pileta'?[]:baldas,medidasMm:[w,d,baldas.at(-1).yMm],
        exhibidor:['repisa','exhibidor','vitrina'].includes(m.tipo),cantidad:1,unidad:'u',costoCLP:0,
        ubicacion:lugar(e,'piso',{xMm:m.x*10+i*(w+12),zMm:m.z*10})}
    }
  }
}
// Esquina mínima en piso. En una balda, desplazamiento respecto del centro como en T1.
function huella(o,p) {
  const [w,d]=o.medidasMm, a=(p.giroGrados||0)*Math.PI/180
  const dx=(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d)/2
  const dz=(Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*d)/2
  return rect(p.xMm+dx,p.zMm+dz,w,d,a)
}
const pasos=[
  rect(670,4800,1340,2130),rect(8450,8620,2980,1720),rect(10330,2180,800,1280),
  rect(11700,6260,1000,920),rect(3100,4800,6200,1200),rect(7610,6000,1200,4300),
  rect(8400,3900,170,7800)
]
export function validarPiso(e,o,p) {
  exigir(natural(p.xMm)&&natural(p.zMm))
  const a=huella(o,p), fin=local(e).edificio.testeroMm
  const otros=valores(e.logistica.objetos).filter(x=>x.id!==o.id&&x.ubicacion.sede===e.sede&&x.ubicacion.soporte==='piso')
  const barreras=otros.map(x=>huella(x,x.ubicacion))
  exigir(p.xMm>=96 && p.zMm>=96 && 2*a.x-p.xMm<=fin-96 && 2*a.z-p.zMm<=9504,'SIN_ESPACIO','Límite del edificio')
  exigir(![...pasos,rect((8400+fin)/2,8800,fin-8400,1600),...barreras].some(b=>overlap(a,b,8)),
    'SIN_ESPACIO','Acceso, puerta o huella ocupada')
  if (o.tipo==='cajon') exigir(p.xMm>=8400,'SIN_ESPACIO')
  // Inundación desde el paso de servicio con el diámetro de la cápsula de T1.
  const ancho=Math.floor((fin-8400)/160), cola=[[9,53]], vistos=new Set(), libres=[]
  const obstaculos=[...barreras,a].filter(b=>b.x>=8400)
  for(let j=0;j<cola.length;j++) {
    const [x,z]=cola[j], k=x*64+z
    if(x<2||x>ancho-2||z<2||z>58||vistos.has(k)) continue
    vistos.add(k)
    const u=8400+x*160,v=z*160
    if(obstaculos.some(b=>touches(b,u,v,260))) continue
    libres.push([u,v])
    cola.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])
  }
  const accesible=(x,z,r)=>libres.some(([u,v])=>(x-u)**2+(z-v)**2<=r*r)
  exigir(accesible(10300,2140,340)&&accesible(11700,6260,340),'SIN_ESPACIO','Paso de servicio bloqueado')
  for(const cama of [...otros,o].filter(x=>x.tipo==='cajon')) {
    const q=cama===o?p:cama.ubicacion
    for(let i=0;i<cama.columnas;i++) for(let j=0;j<cama.filas;j++)
      exigir(accesible(q.xMm+i*400+200,q.zMm+j*400+200,1060),'SIN_ESPACIO','Celda fuera de alcance')
  }
}
export function encajar(e,o,p,padre,vecinos,alto) {
  const nivel=p.nivel??0,b=padre.baldas[nivel]
  exigir(natural(nivel)&&b&&alto<=b.libre,'SIN_ESPACIO')
  const [w,d]=o.medidasMm, a=(p.giroGrados??0)*Math.PI/180
  const cajas=vecinos.filter(v=>(v.ubicacion.nivel??0)===nivel).map(v=>{
    const q=v.ubicacion
    return rect(q.xMm,q.zMm,...v.medidasMm.slice(0,2),(q.giroGrados||0)*Math.PI/180)
  })
  const hx=(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d)/2
  const hz=(Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*d)/2
  const cabe=(x,z)=>Math.abs(x)+hx<=b.ancho/2+.001 && Math.abs(z)+hz<=b.fondo/2+.001 &&
    !cajas.some(c=>overlap(rect(x,z,w,d,a),c,3))
  if(p.xMm!==undefined||p.zMm!==undefined) {
    exigir(Number.isInteger(p.xMm)&&Number.isInteger(p.zMm)&&cabe(p.xMm,p.zMm),'SIN_ESPACIO')
    return {...p,nivel}
  }
  for(let z=Math.ceil(hz-b.fondo/2);z<=b.fondo/2-hz+.001;z+=5)
    for(let x=Math.ceil(hx-b.ancho/2);x<=b.ancho/2-hx+.001;x+=5)
      if(cabe(x,z)) return {...p,nivel,xMm:x,zMm:z}
  exigir(false,'SIN_ESPACIO','Balda llena')
}
