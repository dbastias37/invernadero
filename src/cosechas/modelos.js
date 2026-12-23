import {fruta,presentarLote} from '../feria/cosecha2.js'
import {T,group,box,cyl,ball,ring,batch,sign,writing,tube,green,pine,ivory,iron} from '../art.js'

export function papa(g,x,y,z,n=0){
 const a=group(g,x,y,z)
 a.rotation.y=n*2.15
 ball(a,n%2?0xd59847:0xe5b764,0,0,0,.059,.036,.041)
 ball(a,0xe2ac5e,-.03,.004,-.005,.033,.027,.037)
 for(let i=0;i<7;i++){
  const t=i*2.3,r=.22+.105*i
  ball(a,i%2?0x9c6538:0x754321,.059*r*Math.sin(t),.036*Math.sqrt(1-r*r),.041*r*Math.cos(t),.003,.002,.0027,6)
 }
 return a
}
function fruto(g,x,y,z,c){
 ball(g,c,x,y,z,.043,.04,.043)
 for(let i=0;i<5;i++){
  const t=i*1.2566
  ball(g,0x4c7e31,x+.011*Math.sin(t),y+.039,z+.011*Math.cos(t),.005,.004,.015).rotation.y=t
 }
}
export const tipos=['hojas','papas','tomate','frutos','flor','espigas','raiz','paquete']
export function contenido(g,tipo){
 const base=group(g)
 base.name='producto-'+tipo
 if(tipo==='papas'||tipo==='tomate'){
  for(let i=0;i<3;i++){
   const x=(i-1)*.099,z=i===1?-.056:.034
   if(tipo==='papas')papa(base,x,.143,z,i)
   else fruto(base,x,.144,z,i===2?0xd9341f:0xec4a2b)
  }
 }else if(tipo==='paquete'){
  box(base,0xeed5aa,0,.137,0,.31,.128,.203,.028)
  box(base,pine,0,.137,0,.041,.131,.206,.005)
  box(base,ivory,.07,.201,0,.066,.003,.086)
 }else{
  for(const x of [-1,1])for(const z of [-1,1]){
   const a=group(base,x*.083,.077,z*.054)
   if(tipo==='raiz'){
    papa(a,0,.041,0,x+z)
    if(x===1)papa(a,-.08,.1,0,1)
   }else if(tipo==='frutos'){
    fruto(a,0,.058,0,0xff9835)
    if(x===1)fruto(a,-.08,.083,0,0x9ecd35)
   }else if(tipo==='hojas'){
    for(let i=0;i<9;i++){
     const t=i*Math.PI*2/9
     ball(a,i%2?0x608235:0x95ae41,.034*Math.sin(t),.07,.03*Math.cos(t),.027,.09,.022).rotation.set(.38*Math.cos(t),0,-.38*Math.sin(t))
    }
   }else{
    for(let i=0;i<4;i++){
     const t=i*2.5,A=group(a,.036*Math.cos(t),0,.031*Math.sin(t))
     A.rotation.z=.2*Math.cos(t)
     cyl(A,0x698342,0,.074,0,.003,.145)
     if(tipo==='espigas')ball(A,i%2?0xb28cdb:0x9278bf,0,.147,0,.016,.049,.016)
     else{
      for(let n=0;n<8;n++)ball(A,i%2?0xf69624:0xffce4e,.021*Math.sin(n*.785),.145,.021*Math.cos(n*.785),.016,.013,.016)
      ball(A,0x8b5420,0,.15,0,.018)
     }
    }
   }
  }
 }
 return batch(base)
}

// La mesa sigue unida al extremo del mostrador al trasladarlo o girarlo.
export function prepararMesa(o){
 const g=group(o.node,0,o.h,-o.d/2-.29)
 g.name='Preparación de cosecha'
 g.rotation.y=Math.PI/2
 const metal=0xabbfbb
 box(g,pine,0,-.047,0,.58,.089,.68,.012)
 for(const z of [-.26,.26])box(g,green,.218,-o.h/2,z,.063,o.h,.063,.009)
 sign(g,0,-.048,.342,.51,.062,0,writing('COSECHA  ·  PREPARACIÓN'))
 batch(g)
 const lavable=group(g)
 box(lavable,metal,0,.009,0,.58,.03,.675,.01)
 box(lavable,0x5a7b77,0,.026,-.124,.41,.012,.272,.01)
 box(lavable,0x315452,0,.034,-.124,.365,.012,.232,.009)
 tube(lavable,metal,[[-.22,.02,-.18],[-.22,.24,-.18],[-.148,.26,-.147],[-.126,.198,-.143]],.014)
 for(const x of [-1,1])cyl(lavable,x<0?0x8bb3be:0xce6540,-.22,.056,-.165+x*.076,.018,.057)
 batch(lavable)
 const balanza=group(g)
 box(balanza,ivory,0,.057,.182,.392,.067,.29,.014)
 box(balanza,iron,0,.057,.327,.234,.052,.007,.003)
 cyl(balanza,metal,0,.096,.177,.14,.014)
 ring(balanza,0x7f938d,0,.106,.177,.137,.006)
 batch(balanza)
 // Antes del montaje, la pileta descansa en dos tacos de embalaje.
 const tacos=group(g)
 for(const x of [-.214,.214])box(tacos,0xd5a573,x,.04,0,.07,.096,.61,.006)
 batch(tacos)
 const agua=group(g)
 cyl(agua,0x84dbe4,-.126,.11,-.143,.008,.17)
 for(let n=0;n<13;n++)ball(agua,0x9bd8e4,Math.cos(n)*.11,.039+.003*n,-.124+Math.sin(n)*.071,.011)
 batch(agua)
 const bulto=group(g,0,.113,.176)
 bulto.scale.setScalar(.72)
 for(const tipo of tipos)contenido(bulto,tipo)
 let lectura,valor
 function mostrar(e,enMano,gesto){
  const l=e.vivero.cosecha[0],p=e.vivero.preparacion||{}
  g.visible=!!(e.ventas&&(p.lavable||e.mundo?.compras?.lavable))
  const progreso=k=>p[k]?1:gesto?.pedido===k?gesto.n:0
  tacos.visible=!p.lavable
  tacos.scale.y=Math.max(.001,1-progreso('lavable'))
  lavable.position.y=.094*(1-progreso('lavable'))
  balanza.visible=!!p.lavable&&!!(p.balanza||e.mundo?.compras?.balanza)
  balanza.position.x=-.092*(1-progreso('balanza'))
  balanza.rotation.y=.17*(1-progreso('balanza'))
  agua.visible=gesto?.pedido==='limpiar'&&gesto.n>0&&!gesto.hecho
  bulto.visible=!!(enMano&&l?.alimento&&l.limpio&&!l.cerrado)
  bulto.position.set(0,l?.pesado ? .036 : -.028,l?.pesado ? .176 : -.123)
  const real=bulto.visible&&presentarLote(bulto,l)
  for(const a of bulto.children)if(a.name.startsWith('producto-'))a.visible=!real&&a.name==='producto-'+(l?.cerrado?'paquete':l?.tipo)
  const n=mesa.lecturaBolsa||bulto.visible&&l.pesado||0
  if(valor!==n){
   valor=n
   if(lectura){
    lectura.removeFromParent();lectura.geometry.dispose()
    lectura.material.map.dispose();lectura.material.dispose()
   }
   lectura=sign(balanza,0,.057,.332,.205,.046,0,writing(mesa.lecturaBolsa?(n/1000).toFixed(3).replace('.',',')+' kg':n+' g','#a1f5ca'))
  }
 }
 const mesa={g,mostrar,lecturaBolsa:0}
 return mesa
}

function collar(g){
 for(const lado of [-1,1]){
  box(g,0xa6623f,lado*.166,.074,0,.018,.15,.349,.004)
  box(g,0xb67751,0,.074,lado*.166,.314,.15,.018,.004)
  for(const z of [-.143,.143])box(g,green,lado*.166,.082,z,.021,.144,.023,.003)
 }
}
export function mostrarCollar(){
 const g=new T.Group()
 collar(g);batch(g)
 g.traverse(n=>n.raycast=()=>{})
 return {presentar(x,t){
  if(!x)return
  if(g.parent!==x.o.node)x.o.node.add(g)
  g.position.set(x.x,x.y+.21*(1-t),x.z)
  g.rotation.y=.09*(1-t)
 },quitar:()=>g.removeFromParent()}
}

export function prepararCultivo(x,p){
 const g=group(x.o.node,x.x,x.y,x.z)
 const unidades=new Map()
 if(p.collar){
  collar(g)
  if(p.aporcada){
   box(g,0x654125,0,.063,0,.317,.122,.317)
   for(let n=0;n<70;n++)ball(g,n%2?0x835533:0x493021,Math.sin(n*31)*.143,.123,Math.cos(n*7.2)*.145,.007,.004,.007,6)
  }
 }
 batch(g)
 if(p.recogida?.paso===2){
  const altura=p.collar ? .146 : .027
  for(const [i,u] of p.recogida.unidades.entries()){
   if(u.extraida)continue
   const a=group(g,u.x,altura,u.z)
   const pieza=fruta({...u,clave:'F019',variante:p.variante,vida:1})
   pieza.rotation.y=i*2.15
   pieza.position.y=-pieza.children[0].geometry.boundingBox.max.y/2
   a.add(pieza)
   a.scale.setScalar(Math.cbrt(u.gramos/148))
   a.name=u.id
   unidades.set(u.id,a)
  }
 }
 g.updateWorldMatrix(true,true)
 return {g,unidades,liberar(){
  g.removeFromParent()
  g.traverse(obj=>{
   if(obj.userData.compartido)return
   obj.geometry?.dispose()
   if(obj.material?.vertexColors)obj.material.dispose()
  })
 }}
}

// Al ceder la tierra, los terrones que quedan en la piel caen sobre el surco.
export function terrones(scene){
 const g=group(scene)
 g.visible=false
 let t=0
 for(let n=0;n<13;n++)ball(g,n%2?0x78452b:0x50331f,0,0,0,.004,.006,.005,6).raycast=()=>{}
 return {soltar(pto){g.position.copy(pto);t=0;g.visible=true},
  paso(dt){
   if(!g.visible)return
   t+=dt
   if(t>.29){g.visible=false;return}
   for(const [i,m]of g.children.entries()){
    const u=Math.max(0,t-i*.006)
    const r=.016+u*(.22+i*.011)
    m.position.set(Math.cos(2.4*i)*r,u*(.092+i*.045)-4.9*u*u,Math.sin(2.4*i)*r)
    m.visible=m.position.y>-.133
   }
  },
  ocultar(){g.visible=false}}
}
