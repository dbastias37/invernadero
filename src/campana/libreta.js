import {T,group,box,green,copper,ivory,sign} from '../art.js'
import {porId} from './catalogo.js'
import {porClave,peso} from '../vivero/catalogo.js'
import {tejido} from '../vivero/escena.js'
import {limpiar,limitesVisibles} from '../estudio/malla.js'

const ejercicios={F001:'Humedad · evita el encharcamiento',O001:'Floración · deja abrir el botón',
 F019:'Tubérculos · cubre la base de tierra',F030:'Luz · mide un día completo',
 X001:'Paciencia · espera el hijuelo',O021:'Drenaje · deja secar la mezcla'}
const hojas=['La primera hoja','Diario de la tienda']
export function crearLibreta(ctx){
 const g=group(ctx.scene,10.68,1.55,.167)
 g.name='Lo que creció aquí'
 box(g,green,0,0,0,1.064,.737,.046,.018)
 box(g,ivory,0,0,.023,1.026,.701,.024,.008)
 const papel=sign(g,0,0,.037,1.016,.69,0,()=>{})
 const mapa=papel.material.map,c=mapa.image.getContext('2d')
 mapa.anisotropy=8
 for(let i=0;i<9;i++)box(g,copper,0,-.298+.074*i,.045,.046,.009,.013,.003)
 let i=0,t=0,fin=false,alfa=0,modelo,anterior='',detalle=false,esp=0
 g.visible=false
 function texto(s,x,y,tam,ancho,color='#244c41',familia='bold Georgia'){
  c.fillStyle=color;c.font=familia.replace(' ',' '+tam+'px ');c.fillText(s,x,y,ancho)
 }
 function quitar(){
  if(modelo){modelo.removeFromParent();limpiar(modelo);modelo=null}
 }
 function imprimir(){
  const e=ctx.juego.leer(),libro=e.herbario||{},claves=Object.keys(libro)
  i=(i+2+claves.length)%(2+claves.length)
  const clave=claves[i-2],r=libro[clave],f=porClave.get(clave)
  const h=e.hitos,s=e.vivero
  const firma=[i,detalle,e.dia,claves.length,JSON.stringify(h),JSON.stringify(r),s.cosecha.length,Math.round(s.energia?.costoCLP||0),s.cuidados?.ml].join('/')
  if(firma===anterior)return
  anterior=firma;quitar()
  const terracota='#964627'
  c.fillStyle='#fff2ce';c.fillRect(0,0,1024,705)
  for(let j=0;j<2;j++){
   const x=j*512
   c.fillStyle=j?'#8d4b35':'#215740';c.fillRect(x,0,512,76)
   texto(j?'Lo que creció aquí':hojas[i]||'Cuaderno de campo',x+37,53,42,439,'#fff1ca')
   c.fillStyle='#c8b798'
   for(let k=0;k<7;k++)c.fillRect(x+33,212+64*k,439,1)
  }
  const linea=(j,s,a,b)=>{texto(a,j*512+37,129,36,436,terracota);s.forEach((v,k)=>texto(v,j*512+37,195+64*k,30,436,'#244c41','bold Arial'));texto(b,j*512+37,666,26,434,terracota,'italic Georgia')}
  if(!f){
   if(i===0){
    linea(0,['Mezcla nivelada o disco húmedo.','Una semilla en cada alvéolo.','Rocía con el aspersor.','Espera a que se afirme la raíz.','Levanta el pan con la pala.','Trasplanta a tierra preparada.','Mantén H para ver el plano.'],'De la semilla al cajón','Cata   ·   Guía de bolsillo')
    linea(1,Object.keys(ejercicios).map(k=>(libro[k]?.trasplante?'✓  ':'○  ')+porClave.get(k).nombre).concat([claves.length+' especies descubiertas']),'Los sobres de Cata','Arrastra la hoja para ver las fichas')
   }else{
    linea(0,['Margen de hoy   '+peso(h.margen),'Cierres positivos   '+h.jornadas+' / 3','Grupos vendidos   '+h.grupos+' / 2','Subgrupos   '+h.subgrupos+' / 6','Agua por goteo   '+((s.cuidados?.ml||0)/1000).toFixed(2)+' L','Luz medida   '+(s.energia?.kWh||0).toFixed(2)+' kWh','Cosechas en espera   '+s.cosecha.length],e.nombre,'Día '+e.dia+'  ·  '+e.ventas+' ventas en este local')
    linea(1,[[h.cajon,'Armar un cajón'],[h.floracion,'Ver una floración'],[h.cosecha,'Terminar una cosecha'],[h.aislamiento,'Completar un aislamiento'],[h.encargoMultiple,'Entregar varias macetas'],[h.riego,'Instalar el goteo'],[h.red>1,'Visitar otro barrio']].map(([ok,s])=>(ok?'✓  ':'○  ')+s),'Obras y nuevos barrios','Busca el plano en la pared del fondo')
   }
  }else{
   const ficha=porId.get(f.id),p=Object.values(s.plantas).find(p=>p.clave===clave)
   const dia=d=>d?'día '+d:'—'
   const activo=p?p.avisoCuidados||p.avisoLuz||'Humedad   '+Math.round(p.agua)+' %':'Precio guía   '+peso(f.venta)
   linea(0,[f.latin||ficha.latin,ficha.grupo,ficha.luz+'   ·   Riego '+ficha.riego,ficha.suelo||f.suelo,ejercicios[clave]||ficha.riesgo,'Venta   '+Math.round(f.segundos/60)+' min en condiciones ideales',activo],f.nombre,'Ficha '+(i-1)+' de '+claves.length+'   ·   '+clave)
   linea(1,['','','','Brote   '+dia(r.brote)+'   ·   Trasplante   '+dia(r.trasplante),'Alta   '+dia(r.alta)+'   ·   Madurez   '+dia(r.madura),'Cosecha   '+dia(r.cosecha),r.venta?'Primera venta   '+peso(r.venta.monto)+'   ·   '+dia(r.venta.dia):'Primera venta   —'],detalle?'Raíces y primer brote':'Muestra botánica',r.siembra?'Primera siembra   ·   '+dia(r.siembra):'Recibida   ·   '+dia(r.dia))
   modelo=tejido(f,{pose:detalle?3.15:Math.max(3,Math.min(6.95,r.edad||6.95)),variante:r.variante||0,semillaVisual:r.semilla||74129,lod:2,estres:0,organos:[],sintomas:[],corte:detalle},!detalle)
   const limites=limitesVisibles(modelo),tam=limites.getSize(new T.Vector3()),centro=limites.getCenter(new T.Vector3())
   const escala=.191/Math.max(tam.x,tam.y,tam.z,.01)
   modelo.scale.setScalar(escala)
   modelo.position.set(.253-centro.x*escala,.105-centro.y*escala,.157-centro.z*escala)
   g.add(modelo)
  }
  mapa.needsUpdate=true
 }
 function foco(){
  if(!g.visible||ctx.ctrl.moving||ctx.util||!ctx.ray.intersectObject(papel)[0])return
  const claves=Object.keys(ctx.juego.leer().herbario||{}),f=porClave.get(claves[i-2])
  return {id:'herbario',prioridad:90,fijar:true,texto:(f?.nombre||hojas[i])+' · Arrastra de lado o gira la rueda'+(f?' · E Cambiar muestra':''),
   progreso:Math.abs(t),usar:()=>{if(f){detalle=!detalle;imprimir()}else ctx.avisar('Pasa la hoja hacia la izquierda para avanzar.')},
   gesto:({dx})=>{
    if(fin)return
    t=Math.min(1,Math.max(-1,t-dx/96));papel.rotation.y=t*.08
    if(Math.abs(t)>=1){fin=true;pasar(Math.sign(t))}
   },soltar:()=>{fin=false;t=0;papel.rotation.y=0}}
 }
 function pasar(n){
  i+=n;detalle=false;ctx.sonido('hoja');imprimir()
 }
 function paso(dt){
  g.visible=!!ctx.juego.leer().vivero.regalo
  if(!g.visible)return
  if(!anterior)imprimir()
  if(ctx.ctrl.player.x>14||ctx.ctrl.player.z>4)return
  if((esp-=dt)<=0){esp=.55;imprimir()}
  if(modelo){alfa+=dt*.42;modelo.rotation.y=alfa}
 }
 return {iniciar(){i=0;detalle=false;esp=0;anterior='';paso(0);g.updateWorldMatrix(true,true)},
  paso,foco,rueda(n){if(foco()){pasar(Math.sign(n));return true}},salir(){quitar();g.visible=false}}
}
