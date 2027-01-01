import {enredadera} from '../jardineras/follaje.js'
import {trepa} from '../jardineras/guias.js'
import {follaje} from '../aereas/follaje.js'
import {ramifica} from '../aereas/ramas.js'
import * as T from 'three'
import {tejido,detalleCercano} from '../vivero/tejido.js'
import {v,limpiar} from '../estudio/malla.js'
import {conectar,superficies as perfilesHoja} from '../estudio/cuticula.js'
import {acabado} from './optica.js'
import {sustrato} from './sustrato.js'
import {superficies} from './superficie.js'
import {colonia} from './colonia.js'

function nervaduras(geo){
 const {position,color}=geo.attributes
 const uv=new T.BufferAttribute(new Float32Array(position.count*2),2)
 for(const {b,n,m,doble,carnosa} of geo.userData.laminas||[]){
  if(carnosa||n<4||m<3)continue
  const i=b+(n>>1)*m+(m>>2)
  if(!doble&&color.getY(i)<color.getX(i)*.97)continue
  for(let j=0;j<=n;j++)for(let k=0;k<m;k++){
   const t=doble?Math.min(k,m-1-k)/(m/2-1):k/(m-1)
   uv.setXY(b+j*m+k,j/n,1+2*t)
  }
 }
 geo.setAttribute('uv',uv)
}

export function acabadoFoliar(planta,estado,w){
 const material=acabado(0,estado,w)
 planta.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.color)return
  nervaduras(o.geometry)
  o.material.dispose()
  const perfil=perfilesHoja.get(o.geometry)
  if(!perfil){o.material=material;return}
  const mat=acabado(0,estado,w)
  mat.defines.HOJAS_DOS=1
  mat.onBeforeCompile=s=>{
   conectar(s,perfil)
   s.vertexShader=s.vertexShader.replace('hoja=uv;','hoja=uv; hojaUV=foliar;')
   s.fragmentShader=s.fragmentShader
    .replace('bool lamina=hoja.y>0.;','bool lamina=hojaUV.z>.001;')
    .replace('c=mix(c,vena,nervios*.47);','')
    .replace('relieve=.076*cos(x*6.283)+nervios*.44+.1*fino+.036*micro;','relieve=.1*fino+.036*micro;')
    .replace('float key=max',`float rugosa=.8;
     vec3 efecto=relieveHoja(n,c,rugosa,-V,L,gl_FrontFacing?1.:-1.);
     brillo*=efecto.x;
     float key=max`)
    .replace('gl_FragColor=vec4(lit,1.);','gl_FragColor=vec4(lit*efecto.y+c*efecto.z*vec3(1.37,1.1,.56),1.);')
  }
  o.material=mat
 })
}

export function modelo(estado,radio){
 const {p,e,estres,seco}=estado
 // Las especies muy ramificadas conservan el nivel medio del estudio.
 const lod=detalleCercano(p,e)
 const organos=(p.recogida?.unidades||[]).filter(q=>q.extraida&&q.organo).map(q=>({id:q.organo,cosechado:true}))
 const cae=ramifica(p)
 const guia=estado.ancla&&trepa(p.clave)&&p.edad>.88?enredadera(p,estado.ancla,true):null
 guia?.pintar()
 const planta=guia?guia.g:cae?follaje(p,estado.radioReal,estado.altura,estado.pared,true,seco).g:tejido(e,{ejemplar:p,pose:p.edad,semillaVisual:p.semillaVisual,variante:p.variante||0,
  detalle:true,estres:Math.max(seco?.63:0,estres*.006),organos,lod},true)
 const grupo=new T.Group()
 grupo.add(planta)
 // Dar apoyo a la cubierta antes de la emergencia.
 if(p.edad<.88&&e.inicio==='Semilla'){
  const giro=1-p.edad/.88
  const b=new T.Box3().setFromObject(planta,true)
  const h=b.getSize(v()).y
  planta.rotation.z=(h>b.getSize(v()).x*1.4?.81:0)*giro
  planta.position.y=-.14*h*giro
 }
 const limites=new T.Box3().setFromObject(planta,true)
 const tam=limites.getSize(v()),w=Math.max(.00024,tam.x,tam.z,limites.max.y)
 const r=Math.min(radio||.08,Math.max(.0068,w*1.36),Math.max(.0068,Math.max(tam.x,tam.z)*.9))
 const esc=Math.min(1,3.65*r/Math.max(.001,tam.x,tam.z))
 planta.scale.setScalar(cae||guia?1:esc)
 if(e.clave==='O101'&&!guia)planta.rotation.y=-Math.PI/2
 planta.updateMatrixWorld(true)
 const caja=new T.Box3().setFromObject(planta,true)
 if(!cae&&!guia)caja.min.y=Math.max(0,caja.min.y)
 const alto=caja.getSize(v())
 const ancho=Math.max(alto.x,alto.z,alto.y,.00025)
 acabadoFoliar(planta,estado,w)
 const cara=estado.foco==='acaros'||estado.foco==='pulgon'
 const sitios=superficies(planta,cara,estado.foco?8:1),parche=sitios[0]
 const plaga=colonia(grupo,estado,sitios)
 const suelo=sustrato(grupo,estado,r)
 const centro=caja.getCenter(v())
 const semilla=p.edad<1.7
 const inicial={centro,ancho:ancho*(semilla?2.1:1.48),normal:v(.42,semilla?.81:.56,1).normalize()}
 const brote=grupo.children.find(o=>o.userData.maleza)
 const tierra={centro:brote?brote.position.clone().add(v(0,r*.17,0)):v(.24*r,-.012*r,.18*r),ancho:(brote?1.28:1.07)*r,normal:v(.28,1,.64).normalize()}
 const caraHoja=parche&&{centro:parche.centro,ancho:Math.min(ancho*.59,parche.radio*25),normal:parche.normal.clone().multiplyScalar(cara?-1:1)}
 const enves=caraHoja&&{...caraHoja,normal:caraHoja.normal.clone().negate()}
 return {grupo,planta,suelo,ancho,r,plaga,vistas:{planta:inicial,suelo:tierra,hoja:caraHoja,enves,foco:plaga?.sitio},
  destruir(){
   grupo.removeFromParent()
   limpiar(grupo)
  }}
}
