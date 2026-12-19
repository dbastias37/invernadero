// Bocetos tridimensionales para probar la campaña antes de conectar el estudio.
import {T,group,box,cyl,ring,ball,tube,sign,writing,green,ivory,clay,copper,iron,batch} from '../../src/art.js'
import {especies} from '../../src/cultivo/index.js'
import {catalogo} from './logistica.js'
import {mano20} from '../../src/qx/manos.js'
import {caja20} from '../../src/qx/poses20.js'
const tonos=[0xffce99,0xd78c5b,0x9a5a3c,0x613b30],telas=[green,0xc06043,0x465b80,0x895479]
function persona(g,v){
  const piel=tonos[v.tono],ropa=telas[v.ropa],pelo=[0x402521,0x201d24,0xa95029,0xccc0ae][v.pelo]
  const s=[1,.87,1.18][v.cuerpo]
  const cuerpo=group(g,0,.82,0)
  cuerpo.scale.x=s
  ball(cuerpo,ivory,0,.09,0,.291,.38,.185,24)
  cyl(cuerpo,ropa,0,-.057,0,.266,.51,.337,32).scale.z=.68
  box(cuerpo,ropa,0,.205,.137,.312,.291,.104,.036)
  box(cuerpo,0xce935d,0,-.085,.204,.301,.18,.04,.02)
  for(const k of [-1,1]){
    box(cuerpo,ropa,k*.129,.316,.102,.045,.198,.07,.019).rotation.x=-.42
    ball(cuerpo,copper,k*.121,.291,.191,.015)
    cyl(g,0x34454b,k*.142*s,.365,0,.122,.55,.084)
    ball(g,0x8d472e,k*.142*s,.103,.038,.111,.103,.17,20)
    box(g,iron,k*.142*s,.037,.041,.22,.055,.32,.024)
  }
  const cabeza=group(g,0,1.535,0)
  ball(cabeza,piel,0,0,0,.361,.362,.327,36)
  ball(cabeza,pelo,0,.085,-.042,.396,.351,.344,32)
  for(const k of [-1,1]){
    ball(cabeza,piel,k*.35,-.039,0,.06,.081,.049)
    ball(cabeza,pelo,k*.302,.124,.13,.071,.169,.088,20)
    ball(cabeza,0x36251f,k*.126,-.033,.304,.026,.051,.019,18)
    ball(cabeza,ivory,k*.12,-.014,.32,.008)
    ball(cabeza,0xee8f74,k*.19,-.108,.256,.049,.021,.016)
    ball(cabeza,pelo,k*.13,.057,.304,.048,.011,.01).rotation.z=k*.13
    if(v.accesorio===1)ring(cabeza,iron,k*.125,-.037,.333,.09,.008).rotation.x=0
    if(v.pelo===2||v.pelo===3)ball(cabeza,pelo,k*.319,-.035,-.075,.115,.308,.183,20)
  }
  if(v.accesorio===1)box(cabeza,iron,0,-.037,.333,.07,.011,.01)
  for(let i=0;i<5;i++)ball(cabeza,pelo,-.24+.117*i,.223+.034*Math.cos(i),.225,.12,.106,.074,20).rotation.z=.31
  if(v.pelo===0)ball(cabeza,pelo,.05,.401,-.14,.193,.177,.193,18)
  if(v.accesorio===2){
    cyl(cabeza,0xd9aa58,0,.289,0,.331,.203,.385,36)
    cyl(cabeza,0xecc87b,0,.209,0,.495,.028,.493,48)
    cyl(cabeza,ropa,0,.248,0,.379,.054,.399,36)
  }
  tube(cabeza,0x6f3725,[[-.055,-.145,.299],[0,-.162,.293],[.055,-.145,.299]],.009)
  const brazos=[]
  for(const k of [-1,1]){
    const a=group(g,k*.276*s,1.099,0)
    ball(a,ivory,0,-.103,0,.102,.179,.124,18)
    cyl(a,piel,0,-.301,0,.069,.215,.056)
    ball(a,piel,0,-.434,.018,.075,.099,.073)
    ball(a,piel,-k*.062,-.416,.043,.038,.053,.037)
    a.rotation.z=k*.22;brazos.push(a)
  }
  return t=>{
    brazos[1].rotation.z=v.gesto===1?2.45+.19*Math.sin(t*6):.22
    cabeza.rotation.y=v.gesto===2?.36*Math.sin(t*5):.11*Math.sin(t*1.3)
    cabeza.rotation.z=v.gesto===1?.14:0
  }
}
export function follaje(g,id,semilla=1,flor=true){
  const f=especies[id]??especies.tagetes_patula,r=f.producto
  const roseta=['manojo','hijuelo'].includes(r)
  const n=roseta?25:6
  for(let i=0;i<n;i++){
    const t=i/n,a=i*2.399+semilla*.013, rama=group(g)
    rama.rotation.y=a
    if(roseta){
      const l=.095-t*.045
      const hoja=ball(rama,r==='hijuelo'?[0x6eaca0,0x8cb7ad,0x649d87][i%3]:[0x94bd48,0x6b983a,0xb7d754][i%3],
        .071-t*.068,.028+t*.088,0,l,r==='manojo'?.016:.028,.043,14)
      hoja.rotation.z=.22+1.22*t
      if(r==='manojo')for(let a=0;a<5;a++)ball(hoja,0x99c74e,.7,.1,-.52+a*.25,.22,.65,.25)
    }else{
      const h=.2+Math.sin(i*17+semilla)*.047, ancho=.083-t*.049
      tube(rama,0x4a7437,[[0,0,0],[ancho*.72,h*.5,0],[ancho,h,0]],.003,6)
      for(let j=0;j<8;j++){
        const hoja=group(rama,ancho*(.23+j*.1),h*(.12+j*.094),0)
        hoja.rotation.y=j*2.4
        const l=r==='espiga'?.03:.041
        ball(hoja,[0x427836,0x769640,0x5c8e42][j%3],l*.68,.015,0,l,.006,r==='espiga'?.006:.017).rotation.z=.51
      }
      if(flor&&r==='flor'){
        const centro=group(rama,ancho,h,0)
        centro.rotation.z=-.4
        for(let j=0;j<19;j++){
          const a=j*2.4,b=j<10?.027:.015
          ball(centro,j<10?0xff9628:0xffc041,b*Math.cos(a),j<10?0:.012,b*Math.sin(a),.016,.013,.015)
        }
        ball(centro,0xe46318,0,.02,0,.014)
      }
      if(flor&&r==='espiga')for(let j=0;j<9;j++)ball(rama,j%2?0x9874ce:0x7556a4,ancho+.006*Math.sin(j*4),h+j*.006,.006*Math.cos(j*4),.009,.013,.008)
      if(flor&&r==='racimo')ball(rama,0xd64127,ancho,h*.83,0,.024)
    }
  }
  batch(g)
}
function etiqueta(g,a){
  box(g,0xf6e6c8,0,.115,0,.16,.23,.017,.005)
  box(g,green,0,.185,.009,.154,.067,.003)
  sign(g,0,.186,.012,.137,.042,0,writing(a.nombre))
  sign(g,0,.031,.012,.136,.02,0,writing(a.linea==='seleccion'?'SELECCIÓN':'TEMPORADA','#763e29'))
  const sello=group(g,0,.072,.015)
  sello.scale.set(.32,.25,.1)
  follaje(sello,a.especie,4)
}
export function crearArte(plantillas){
  function copia(g,id){
    const o=plantillas.get(id).node.clone()
    for(const child of [...o.children])if(child.name||child.material?.transparent)o.remove(child)
    o.position.set(0,0,0);o.rotation.set(0,0,0);o.visible=true
    o.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();m.material=m.material.clone()}})
    g.add(o);return o
  }
  return {async instanciar({sku,variante:v={},semillaVisual=21}){
    const raiz=new T.Group(),a=catalogo[sku]
    let animar=()=>{}, planta, dano, mano
    if(sku==='persona')animar=persona(raiz,v)
    else if(sku.startsWith('planta.')){
      const id=sku.slice(7)
      if(!v.solo){
        copia(raiz,'vivero-0')
        cyl(raiz,0x5b3724,0,.137,0,.07,.017)
      }
      planta=group(raiz,0,v.solo?0:.145,0)
      follaje(planta,id,semillaVisual,v.flor??true)
      dano=group(planta,.045,.147,.045)
      ball(dano,0x8bb341,0,0,0,.047,.008,.025).rotation.x=-.5
      for(let j=0;j<9;j++)ball(dano,0x3b481b,Math.sin(j*19)*.021,-.009,.011*Math.cos(j*5),.0044,.0035,.0038)
      dano.visible=false
      if(v.mano){
        mano=mano20({mirror:false,detalle:1});mano.update(caja20())
        mano.root.position.set(.11,.061,-.015);raiz.add(mano.root)
      }
    }else if(a?.especie)etiqueta(raiz,a)
    else if(a?.tipo){
      const o=copia(raiz,({greda:'vivero-0',basalto:'negra',cacao:'cacao-0',trenza:'funda',pliegue:'pliegue',surco:'surco',patio:'patio'})[a.tipo])
      if(v.color&&v.color!=='Natural')o.traverse(m=>{if(m.isMesh){m.material.vertexColors=false;m.material.color.set(v.color==='Bosque'?green:clay)}})
      o.scale.setScalar((a.capacidad===350?.10:a.capacidad===20000?.34:.145)/new T.Box3().setFromObject(o).getSize(new T.Vector3()).x)
    }else if(['panel','hps','regleta'].includes(sku)){
      box(raiz,iron,0,.06,0,.8,.06,.37,.014)
      for(let j=0;j<8;j++)box(raiz,ivory,0,.024,j*.044-.155,.748,.019,.022)
      for(const k of [-1,1])tube(raiz,copper,[[.33*k,.08,-.14],[.2*k,.26,0],[.33*k,.08,.14]],.005)
    }else if(sku==='paquete'){
      for(const k of [-1,1]){
        box(raiz,0xc18a51,0,.115,k*.156,.39,.23,.009)
        box(raiz,0xb27c44,k*.19,.115,0,.009,.23,.31)
      }
      box(raiz,0xf0dcaf,0,.085,0,.365,.149,.298)
      if(!v.abierta)box(raiz,0xe4b476,0,.12,0,.057,.237,.324)
      else{
        const sobre=group(raiz,.034,.137,.012)
        sobre.rotation.x=-1.19
        etiqueta(sobre,catalogo['semilla.lactuca_sativa_hoja.temporada'])
      }
      sign(raiz,0,.13,.163,.129,.055,0,writing('De Cata','#523721'))
      for(const k of [-1,1]){
        const h=group(raiz,k*.194,.23,0)
        box(h,0xcd985e,-k*.097,0,0,.194,.007,.32)
        h.rotation.z=v.abierta?-k*2.1:0
        const mano=mano20({mirror:k<0,detalle:1});mano.update(caja20())
        mano.root.position.set(k*.234,.093,.093);raiz.add(mano.root)
      }
    }else{
      const pieza={mesa:'meson',bandeja:'almaciguero',kit:'cajon-01',repisa:'repisa-fondo',limpieza:'spray',pintura:'balde',collar:'cajon-01'}[sku]
      if(pieza)copia(raiz,pieza)
      else if(sku==='disco')for(let i=0;i<4;i++)cyl(raiz,0x754832,0,.006+.012*i,0,.025,.01)
      else{copia(raiz,'saco');sign(raiz,0,.16,.099,.26,.05,0,writing(a?.nombre||'Mezcla','#38291d'))}
    }
    let tiempo=0
    return {raiz,actualizar(p,dt){
      tiempo+=dt;animar(tiempo)
      if(planta){
        planta.scale.setScalar(p.indice==null?1:p.indice===0?.025:Math.min(1,.12+.21*(p.indice-1+p.progreso01)))
        dano.visible=!!p.sintomas?.length
      }
    },destruir(){
      raiz.removeFromParent()
      raiz.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})
    }}
  }}
}
