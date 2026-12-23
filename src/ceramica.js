import * as T from 'three'
import {azar,ruido,mapa,relieve,reflejos} from './materiales/mapas.js'

const acabados={
 greda:{rugosidad:.86,poro:.026,grano:29,relieve:.93},
 basalto:{rugosidad:.93,poro:.095,grano:48,relieve:1.3},
 patio:{rugosidad:.74,poro:.026,grano:22,relieve:.8},
 surco:{rugosidad:.38,poro:.004,grano:9,relieve:.33},
 pliegue:{rugosidad:.29,poro:.002,grano:6,relieve:.23},
 cacao:{rugosidad:.24,poro:.006,grano:10,relieve:.35}
}
const mapas=new Map(),tau=2*Math.PI
const linea=(d,ancho)=>Math.max(0,1-Math.abs(d)/ancho)**2

function acabado(tipo){
 if(mapas.has(tipo))return mapas.get(tipo)
 const {rugosidad,poro,grano,relieve:fuerza}=acabados[tipo]
 const barro=tipo==='greda',piedra=tipo==='basalto',cacao=tipo==='cacao'
 const w=barro||piedra||cacao?1024:768,h=w*3/8
 const total=h+h/4,tonos=new Uint8ClampedArray(w*total*4),altura=new Float32Array(w*total)
 const r=azar(8195),coccion=ruido(16,7,r),grumos=ruido(177,74,r),torno=ruido(9,104,r)
 const mate=rugosidad>.6
 for(let i=0;i<w;i++){
  const u=i/w,a=u*tau
  const borde=.31+.027*Math.cos(5*a)+.012*Math.cos(15*a)+.009*coccion(u,.4)
  const desvio=.0019*Math.sin(a*3)+.0011*Math.sin(8*a)
  for(let j=0;j<total;j++){
   const interior=j>=h,y=interior?1-(j-h)/(total-h-1):j/(h-1)
   const v=y+desvio,p=j*w+i
   const nube=coccion(u,y),arcilla=grumos(u,y),raya=torno(u,v)
   const punto=r()<poro?(r()>.73?1:-1):0
   const tornoFino=Math.sin(tau*(v*41+.13*nube))
   let valor=(piedra?220:239)+grano*(.42*nube+.38*arcilla+r()-.5)+punto*(piedra?109:55)
   let relieveLocal=.1*arcilla+.18*punto+.047*raya
   if(mate){
    valor+=6*raya+(piedra?1:3)*tornoFino
    relieveLocal+=.055*tornoFino
   }
   if(interior){
    valor-=mate?10:3
   }else if(barro){
    // Dos incisiones hechas en el torno, con el labio inferior iluminado.
    const surco=linea(v-.776,.011)+linea(v-.747,.006)
    valor+=16*linea(v-.765,.011)-92*surco-21*linea(y-.836,.036)+9*linea(y-.886,.018)
    relieveLocal-=.63*surco
   }else if(cacao){
    // Baño de esmalte sobre pasta expuesta. El menisco sigue la misma curva.
    const d=v-borde
    if(d<0)valor=160+18*arcilla+19*(r()-.5)+punto*62
    valor+=12*linea(d-.008,.011)-42*linea(d,.009)
    relieveLocal+=.6*linea(d-.006,.012)
   }else if(piedra)valor-=77*linea(Math.max(0,Math.abs(v-.856)-.014),.006)
   else if(tipo==='patio')valor-=79*linea(Math.max(0,Math.abs(v-.82)-.009),.008)
   else if(tipo==='surco')valor-=14*(.5+.5*Math.cos(18*tau*y/.964))
   // El pie queda en sombra y el canto superior recoge la luz.
   valor+=15*linea(y-1,.034)-25*linea(y,.08)
   tonos[4*p]=valor;tonos[4*p+1]=valor-(barro?7:2)
   tonos[4*p+2]=valor-(barro?15:piedra?0:6);tonos[4*p+3]=255
   altura[p]=relieveLocal
  }
 }
 const m={map:mapa(tipo,new Uint8Array(tonos.buffer),w,total,true,false),roughness:rugosidad,
  normalMap:relieve(tipo,altura,w,total,fuerza,false)}
 Object.assign(m,{envMap:reflejos(),envMapIntensity:mate?.105:cacao?.46:.25})
 mapas.set(tipo,m)
 return m
}

// El exterior se parametriza por altura real, no por número de segmentos.
// Desde el borde hacia adentro se usa una franja lisa del mismo mapa, lejos
// de los filetes exteriores. La oclusión de la cavidad llega hasta el fondo.
export function terminarPieza(m,tipo,h){
 if(!Object.hasOwn(acabados,tipo))return
 const {position,uv}=m.geometry.attributes,perfil=m.geometry.parameters.points
 const colores=new Float32Array(position.count*3)
 let labio=0
 for(let i=1;i<perfil.length;i++)if(perfil[i].y>=perfil[labio].y)labio=i
 for(let i=0;i<position.count;i++){
  const y=position.getY(i)/h,dentro=i%perfil.length>=labio
  const borde=linea(1-y,.04)
  const factor=dentro?.25+.75*y*y:1+.18*borde-.19*linea(y,.09)-(tipo==='greda'?.23*linea(y-.84,.046):0)
  colores.fill(factor,i*3,i*3+3)
  uv.setY(i,dentro?1-.2*y:.8*y)
 }
 m.geometry.setAttribute('color',new T.BufferAttribute(colores,3))
 Object.assign(m.material,acabado(tipo),{vertexColors:true})
 m.material.userData.reflejo=m.material.envMapIntensity
}
