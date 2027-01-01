import * as T from 'three'
import {Malla,v,y,offset,polar,curva,cos,sin,PI,max,min,azar,medir,limpiar} from './malla.js'
import {lamina,semilla20,raices20,tira} from './organos.js'
import {roseta,pencas,allium,albahaca,vara} from './hortalizas.js'
import {solanaceas,legumbre} from './frutos.js'
import {suelo} from './subterraneo.js'
import {mano20} from '../qx/manos.js'
import {dedos} from './gestos.js'
import {papelRaiz} from './papelRaiz.js'
export function nuevaPlanta(e,f){
 const {modo='ciclo',variante=0,semillaVisual:key=7481,estres=0,corte=true,lod=0}=f,j=e.j,extraer=modo==='extraccion',producto=modo==='producto'
 const t=extraer||producto?7:f.pose,all=j>=9&&j<12,hipo=j===17||j===18,leg=j>=16
 const g=new T.Group(),madre=new T.Group(),porcion=new T.Group(),m=new Malla(lod,f.detalle,f.macetaReal),parte=new Malla(lod,f.detalle)
 const r=k=>azar(key+j*199,k),id=e.clave+'-'+e.id+'-'+variante+'-'+key
 g.name=id;madre.name='planta.'+id;porcion.name='cosecha.'+id
 const alza=curva(t,.86,2.13),arco=sin(alza*PI),h=alza*(all?0:leg?.051:j>=12?.034:.012)
 const base=v(all?0:arco*.006,h,0)
 const b={poda:f.poda,m,parte,t,e,j,recorrido:f.recorrido,r,variante,base,estres,color:variante?e.otro:e.color,ancla:base}
 m.epidermis(e.clave,key,t)
 parte.epidermis(e.clave,key,t)
 let avanzar=null
 if(modo==='sobre')papelRaiz(g,e,f)
 else{
  if(t<(hipo?3.1:2.15)){
   // Las cubiertas se contraen sobre el punto de inserción. En arveja
   // y haba los cotiledones quedan abajo mientras sube el epicótilo.
   b.cubierta=1-curva(t,hipo?2.03:1.52,hipo?3.1:2.15)
   b.anclajeSemilla=hipo||all?v():base
   const c=offset(b.anclajeSemilla,y,e.h*.0005*b.cubierta)
   semilla20(b,c,curva(t,.07,.98))
  }
  if(t>.15){
   if(all&&extraer)raices20({...b,m:parte});else if(!f.macetaReal)raices20(b)
   if(alza&&!all)m.tallo(tira(12,s=>v(base.x*s+.0019*arco*sin(PI*s),h*s+.009*arco*sin(PI*s),0)),.001*alza+.0027*curva(t,1.91,4.37),0x83a34a,.001*alza+.0023*curva(t,2,5))
   const u=curva(t,1.04,2.1)*(1-curva(t,2.48,3.62))
   if(u&&all)m.tallo(tira(16,k=>v(.009*u*(1-cos(PI*k)),.043*u*(sin(k*PI)+alza*k*.29),0)),.00093*u,0x7ca14b,.0005*u)
   if(u&&!all&&!hipo)for(let s of [0,PI])lamina(b,m,base,s+.22,u*(leg?.035:.022),u*(leg?.011:j===0||j>=5&&j<=7?.0025:.007),.29,.16,0x8abd4a,'cot')
   if(t>1.84){
    if(j<5)roseta(b)
    else if(j<8)pencas(b)
    else if(j===8)albahaca(b)
    else if(j<12)allium(b)
    else if(j<16)solanaceas(b)
    else legumbre(b)
    if(j<8&&t>7)vara(b)
   }
  }
  if(!producto){
   m.montar(madre);g.add(madre)
   if(corte&&t>2.34){
    let terron=new T.Group(),k=curva(t,2.34,3.47)
    suelo(e,t,variante,key).montar(terron,'Perfil del suelo')
    terron.scale.setScalar(k);g.add(terron)
   }
  }
  if(parte.ind.length){parte.montar(porcion,'Órgano cosechable');g.add(porcion)}
  if(extraer){
   const hand=mano20({detalle:1});hand.cuff.corto(true);g.add(hand.root)
   const anchor=b.ancla.clone(),head=j===1||j===3
   const D=head?.083:all?.016:j>=12?.004:.006
   if(head)anchor.set(.074,.09,.056)
   avanzar=pose=>{
    const k=pose-7,c=curva(k,.025,.34),elev=curva(k,.38,.91)
    porcion.position.set(elev*(all?.12:head?.15:.194),elev*(j>=12?.074:.187)+.024*sin(elev*PI),.071*elev)
    hand.root.position.copy(anchor).add(porcion.position).add(v(.109*(1-c),.038*(1-c),.072*(1-c)))
    hand.root.rotation.set(.24,1.25,.07-.21*elev)
    hand.update(dedos({id:'tirar',agarre:'pinza'},1,1-c,Math.min(2,D*100)))
   }
   avanzar(f.pose)
  }
 }
 g.userData.organos=m.organos
 return {raiz:g,id,avanzar,medir:()=>medir(g),destruir(){g.removeFromParent();limpiar(g)}}
}
