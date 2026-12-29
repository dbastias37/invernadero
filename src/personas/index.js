import {traducir,idioma} from '../idioma/texto.js'
import {grupos,cortesDePelo,normalizar,trabajador,perfil,nombre} from './apariencia.js'
import {escenaJardinero} from './escena.js'
import {vestirManos} from '../qx/manos.js'
import estilos from './estilo.css'

const poses={quieto:'Reposo',caminar:'Caminar',hablar:'Hablar',saludo:'Saludar',no:'Decir que no',apuntar:'Apuntar',estres:'Estrés',risa:'Reír'}
const iconos={
 uniforme:'M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0ZM7 16h10',
 rostro:'M4 11a8 9.5 0 1 0 16 0 8 9.5 0 1 0-16 0M9 10v1m6-1v1m-6 4q3 3 6 0',
 pelo:'M4 15C0 4 10 0 15 4c6-1 8 8 5 13-1-5-4-6-7-9-1 4-6 4-9 7Zm2-1q1 6 6 7 5-1 6-8',
 accesorios:'M2 11h8v3a4 4 0 0 1-8 0Zm12 0h8v3a4 4 0 0 1-8 0Zm-4 2q2-2 4 0M2 11l2-6h2m16 6-2-6h-2',
 giro:'M6 9C0 10 0 15 9 16m6 0c9-1 9-6 3-8M7 13l3 3-3 3m5-16v8',
 zoom:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5',
 izq:'m15 5-7 7 7 7',der:'m9 5 7 7-7 7',listo:'M3 12h18m-7-7 7 7-7 7',
 planta:'M12 21v-8Q1 13 2 5q9-1 10 8m0 3Q11 2 22 2q0 10-10 14M7 21h10'
}
const icono=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+iconos[id]+'"/></svg>'
const boton=(id,contenido,etiqueta='')=>'<button type="button" data-persona="'+id+'"'+
 (etiqueta?' aria-label="'+etiqueta+'" title="'+etiqueta+'"':'')+'>'+contenido+'</button>'
const campos=new Map(grupos.flatMap(g=>g.campos).map(c=>[c.id,c]))
const circular=(n,k)=>(n%k+k)%k

export function crearPersonas({renderer,ctrl,sonido=()=>{}}){
 let estilosPorModelo
 let aceptar=null,datos,grupo,cerca,gesto,dedo,sugerir
 const nodo=document.createElement('section')
 nodo.id='vestidor'
 nodo.hidden=true
 nodo.setAttribute('role','dialog');nodo.setAttribute('aria-modal','true')
 nodo.setAttribute('aria-label','Crear personaje')
 const estilo=document.createElement('style');estilo.textContent=estilos
 document.head.append(estilo)
 nodo.innerHTML=`
  <div class="v-escena">
    <div class="v-luz"></div>
    <header><span>${icono('planta')} Invernadero</span>${boton('zoom',icono('zoom')+'<span>Acercar</span>','Acercar o alejar')}</header>
    <div class="v-pose">
      <div>${boton('anterior',icono('izq'),'Gesto anterior')}<button type="button" data-persona="repetir"></button>${boton('siguiente',icono('der'),'Gesto siguiente')}</div>
      <span>${icono('giro')} Arrastra para girar</span>
    </div>
  </div>
  <form class="v-ficha">
    <header><h1>Tu personaje</h1>
      <div class="v-genero">${boton('jardinera','')}${boton('jardinero','')}</div>
      <label>Nombre<input name="nombre" placeholder="Tu nombre" maxlength="22" autocomplete="off" spellcheck="false"></label>
      <nav>${grupos.map(g=>boton(g.id,icono(g.id)+g.titulo)).join('')}</nav>
    </header>
    <div class="v-opciones"></div>
    <footer><button type="submit" data-persona="confirmar">Confirmar personaje ${icono('listo')}</button></footer>
  </form>`
 document.body.append(nodo)
 const consulta=s=>nodo.querySelector(s)
 const ficha=consulta('form'),input=consulta('input'),opciones=consulta('.v-opciones'),cuadro=consulta('.v-escena')
 const escena=escenaJardinero(renderer,cuadro)
 const control=id=>consulta('[data-persona="'+id+'"]')
 const pulsado=(id,b)=>control(id).setAttribute('aria-pressed',String(!!b))
 function zoom(v){
  cerca=v;escena.acercar(v);pulsado('zoom',!!v)
  control('zoom').querySelector('span').textContent=v?'Alejar':'Acercar'
 }
 function pose(id){
  gesto=id;escena.pose(id)
  control('repetir').textContent=poses[id]
 }
 function mostrar(){
  pulsado('jardinera',!(datos.base%2));pulsado('jardinero',datos.base%2)
  for(const g of grupos)pulsado(g.id,g===grupo)
  opciones.innerHTML=grupo.campos.filter(c=>c.id!=='aros'||!(datos.base%2)).map(c=>{
   const n=datos[c.id]
   const swatches=c.colores?.map((col,i)=>
    '<button type="button" data-persona="'+c.id+':'+i+'" aria-pressed="'+(i===n)+'" title="'+c.opciones[i]+'" aria-label="'+c.opciones[i]+'" style="--muestra:'+col+'"></button>').join('')
   const valor=c.id==='base'?'Rostro '+String(1+Math.floor(n/2)).padStart(2,'0'):c.opciones[n]
   const valorHTML=swatches?'<span>'+valor+'</span>':
    '<div class="v-cambio">'+boton(c.id+':-',icono('izq'),c.titulo+' anterior')+
     '<span aria-live="polite">'+valor+'</span>'+boton(c.id+':+',icono('der'),c.titulo+' siguiente')+'</div>'
   return '<div class="v-atributo"><div><strong>'+c.titulo+'</strong>'+valorHTML+'</div>'+
    (swatches?'<div class="v-muestras">'+swatches+'</div>':'')+'</div>'
  }).join('')
 }
 function personalizar(){
  const restaurar=document.activeElement?.dataset?.persona
  if(sugerir)input.value=trabajador(datos).nombre
  escena.vestir(datos)
  mostrar()
  if(restaurar)control(restaurar)?.focus({preventScroll:true})
 }
 function elegir(per,callback){
  if(aceptar)return
  datos=normalizar(per?.apariencia)
  estilosPorModelo=[]
  aceptar=callback
  sugerir=!nombre(per?.nombre)
  input.value=nombre(per?.nombre)||trabajador(datos).nombre
  input.setCustomValidity('')
  control('jardinera').textContent={ja:'女性',fr:'Femme','zh-CN':'女',en:'Woman'}[idioma()]||'Jardinera'
  control('jardinero').textContent={ja:'男性',fr:'Homme','zh-CN':'男',en:'Man'}[idioma()]||'Jardinero'
  grupo=grupos[0]
  nodo.hidden=false
  personalizar()
  escena.frente()
  zoom(false)
  pose(document.body.classList.contains('quieto')?'quieto':'saludo')
  input.focus({preventScroll:true});input.select()
 }
 function aplicar(per){
  const colores=per?perfil(per.apariencia):null
  vestirManos(colores)
  for(const h of ctrl.arms.hands)h.brazo.material.color.set(colores?.tela||'#365a4d')
 }
 nodo.addEventListener('keydown',e=>e.stopPropagation())
 nodo.addEventListener('keyup',e=>e.stopPropagation())
 nodo.addEventListener('click',e=>{
  const id=e.target.closest('button')?.dataset?.persona
  if(!id||id==='confirmar')return
  sonido('hover')
  const g=grupos.find(g=>g.id===id)
  if(g){
   grupo=g;mostrar();zoom(g.cerca);opciones.scrollTop=0;return
  }
  if(id==='jardinera'||id==='jardinero'){
   const previo=datos.base%2,nuevo=Number(id==='jardinero')
   if(previo===nuevo)return
   const {peinado,aros,barba}=datos
   estilosPorModelo[previo]={peinado,aros,barba}
   datos=normalizar({...datos,base:datos.base-previo+nuevo,peinado:undefined,aros:undefined,barba:0,...estilosPorModelo[nuevo]})
   personalizar();return
  }
  if(id==='zoom'){zoom(!cerca);return}
  if(id==='anterior'||id==='siguiente'||id==='repetir'){
   const lista=Object.keys(poses)
   pose(lista[circular(lista.indexOf(gesto)+(id==='anterior'?-1:id==='siguiente'?1:0),lista.length)])
   return
  }
  const [clave,valor]=id.split(':'),campo=campos.get(clave)
  if(!campo)return
  const paso=clave==='base'?2:1
  const avance=valor==='+'?paso:-paso
  if(clave==='peinado'){
   const lista=cortesDePelo(datos.base)
   datos.peinado=lista[circular(lista.indexOf(datos.peinado)+avance,lista.length)]
  }else datos[clave]=campo.colores?Number(valor):circular(datos[clave]+avance,campo.opciones.length)
  if(clave==='gorro')zoom(true)
  if(clave==='zapatos')zoom('pies')
  if(clave==='variante'||clave==='guantes'||clave==='tela')zoom(false)
  personalizar()
 })
 input.addEventListener('input',()=>{sugerir=false;input.setCustomValidity('')})
 ficha.addEventListener('submit',e=>{
  e.preventDefault()
  if(!aceptar)return
  if(!nombre(input.value)){
   input.setCustomValidity(traducir('Elige un nombre de hasta 22 letras o números.'));input.reportValidity();return
  }
  const resultado=trabajador(datos,input.value),cerrar=aceptar
  aceptar=null;dedo=null;nodo.hidden=true;escena.retirar()
  aplicar(resultado);sonido('elegir');cerrar(resultado)
 })
 cuadro.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return
  dedo={id:e.pointerId,x:e.clientX};if(!document.pointerLockElement)cuadro.setPointerCapture(e.pointerId)
 })
 cuadro.addEventListener('pointermove',e=>{
  if(e.pointerId!==dedo?.id)return
  escena.girar((e.clientX-dedo.x)*.012);dedo.x=e.clientX
 })
 cuadro.addEventListener('lostpointercapture',()=>{dedo=null})
 cuadro.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0)},{passive:false})
 return {elegir,aplicar,get abierto(){return !!aceptar},paso(dt){if(aceptar)escena.paso(dt)}}
}
