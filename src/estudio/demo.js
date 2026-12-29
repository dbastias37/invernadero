import {cambiarIdioma,traducir} from '../idioma/texto.js'
import combinaciones from '../../assets/estudio/combinaciones.json' with {type:'json'}
import * as T from 'three'
import {fotografia,arte,opciones,visor,real,ficha,macetas} from './visor.js'
import {manifiesto,porSku} from './manifiesto.js'
import {fichas,sintomas,nombres,etapas} from './fichas.js'
import {clips,montarClip,secuencia,anguloClip} from './gestos.js'
import {medir,v,PI,clamp} from './malla.js'
import fotos from '../../assets/estudio/fotos.json' with {type:'json'}
import vueltas from '../../assets/estudio/vueltas.json' with {type:'json'}
import sanidad from '../../assets/estudio/sanidad.json' with {type:'json'}

import {iniciarHuerta} from "./mesa.js"
if(window.frameElement?.lang)cambiarIdioma(window.frameElement.lang)
if(!document.documentElement.hasAttribute("data-iniciales")&&(location.hash==="#raices"||(!location.hash&&(!__PRUEBAS__||window.parent!==window))))iniciarHuerta();else{document.getElementById("huerta").hidden=true;document.getElementById("original").hidden=false
const $=id=>document.getElementById(id),click=(id,fn)=>$(id).onclick=fn
const on=(id,b)=>$(id).classList.toggle('on',b),txt=(id,s)=>$(id).textContent=s
const opt=(key,s)=>'<option value="'+key+'">'+s+'</option>'
const vista=visor($('lienzo')),direcciones=[[0,.17],[PI/2,.25],[PI,.14],[PI*1.5,.33],[.36,1.56],[.24,-1.55]]
const cultivares={1:['Oro y caoba','Caoba','Amarillo limón'],5:['Violeta','Blanco','Rosa'],6:['Enano dorado','Alto dorado','Cobrizo']}
let cultivar=0,atras=false,ritmo=1
const acciones=[['Cortar hoja','h',5],['Retirar flor','capitulo',5],['Extraer papa','papa',6],['Cosechar tomate','fruto',18],['Separar hijuelo','hijuelo',1],['Cortar espiga','espiga',11],['Desgranar','grano',8]]
const cosechas=new Map()
function clave(){return [e.i,semilla,cultivar].join('-')}
function retirados(){return cosechas.get(clave())||0}
function organos(){
 const [_,id]=acciones[e.i]
 return Array.from({length:retirados()},(_,i)=>({id:id+(e.i===4?'':i),cosechado:true}))
}
click('ritmo',()=>{ritmo=ritmo===1?.25:ritmo===.25?2:1;txt('ritmo',String(ritmo).replace('.',',')+'×')})
let e=fichas[6],sku='planta.'+e.id,modo='botanica',pose=7,semilla=74129,maceta=macetas[e.i]
let corte=false,cepellon=false,wire=false,parado=false,noche=false,local=false,auto=false,play=false
let ejemplar,segundo,bis,comparar=false,turno=0,detalle=0,estado=0,separar=false
let enfermedad=0,nivel=1,aislar=true,girar=false,clip=clips[10],tamano=1,sesion,rechazo=false
let muestra,marcas=[]
const ensayoVisual=(i,j)=>i===4&&(j===0||j===2)
let marca=0,sucio=true,ultimo=0,ocupa=false
const grados=['Temprano','Evidente','Recuperación']
const favoritos=opciones.filter(o=>o.familia==='Maceteros'&&!['plato','juego'].includes(o.tipo))
const esPlanta=()=>modo==='botanica'||modo==='salud'
const elegirOrgano=()=>enfermedad===3?'raiz':enfermedad===5?['h11','h6','h4','h7','h18','h10','h8'][e.i]:enfermedad>=7?null:'h0'
function resize(){
 for(let [el,cam] of [[$('lienzo'),vista],[$('doble'),bis]])if(cam&&el.clientWidth)cam.ajustar(el.clientWidth,el.clientHeight)
 sucio=true
}
new ResizeObserver(resize).observe($('visor'))
vista.orbit.addEventListener('change',()=>sucio=true)
function parametros(){
 let o=porSku.get(sku)
 let config={pose,cultivar,organos:organos(),semillaVisual:semilla,lod:detalle,corte,maceta,cepellon,sintomas:marcas,id:'SH-'+semilla}
 if(modo==='salud'){
  const organo=elegirOrgano()
  config.corte=enfermedad===3||corte
  config.sintomas=[{tipo:sintomas[enfermedad],organo,severidad01:nivel===0?.26:.95,activo:nivel!==2,semilla:187}]
  config.aislarOrgano=aislar?organo:null
  config.girar=girar?organo:null
 }
 if(modo==='catalogo'){
  config={id:'SH-'+semilla,semillaVisual:semilla,lod:detalle,separar,apilar:separar,abertura:estado,llenado01:1-estado,humedad01:estado,intensidad:estado,paso:Math.round(estado*3),lleno:estado>.83}
  if(o.familia==='Maceteros'&&o.tipo!=='juego'&&o.tipo!=='plato'&&estado>.8)
   return ficha('planta.'+e.id,{...config,pose:5,maceta:sku})
 }
 return ficha(sku,config)
}
function posicion(){
 if(modo==='gestos')return anguloClip(clip)
 if(modo==='catalogo'&&sku.startsWith('semilla.'))return [atras?PI:0,.001]
 if(modo==='catalogo')return [/^(semilla|patrocinio|libro|cartel|cata.nota|telefono)/.test(sku)?.16:.52,.29]
 if(modo==='salud'&&aislar&&elegirOrgano())return [.42,1.09]
 return [pose<1.5?.86:.56,pose<1.5?.14:corte?.14:[.62,.29,.21,.27,.56,.31,.23][e.i]]
}
function inspeccion(){
 ejemplar.raiz.traverse(o=>{if(o.isMesh)o.material.wireframe=wire})
 sucio=true
}
async function cargar(reencuadrar=true){
 const ronda=++turno,config=parametros(),esGesto=modo==='gestos'
 let nuevo=esGesto?await montarClip(clip,tamano,{especie:e.id,semillaVisual:semilla,sintomas:marcas,id:'SH-'+semilla}):await arte.instanciar(config)
 if(ronda!==turno){nuevo.destruir();return}
 ejemplar?.destruir();ejemplar=nuevo
 if(esGesto)await nuevo.mostrar(pose/8,true)
 if(ronda!==turno)return
 vista.montar(ejemplar.raiz,...posicion(),reencuadrar,esGesto?1.22:sku.startsWith('semilla.')?1.24:1.11)
 if(local)await vista.entorno(true)
 inspeccion();numeros();actualizarEtapa()
}
function numeros(){
 let m=medir(ejemplar.raiz)
 txt('sku',(porSku.get(sku).skuComercial??sku)+'  ·  SH-'+semilla)
 $('stats').innerHTML=Object.entries({'Tamaño':m.medidas.map(real).join(' × '),'Vértices':m.vertices.toLocaleString('es-CL'),'Triángulos':m.triangulos.toLocaleString('es-CL'),'Llamadas del modelo':m.llamadas,'Malla y texturas':(m.memoria/1048576).toFixed(2)+' MB'}).map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')
}
async function elegir(i=e.i,seccion='botanica',p=7){
 detener()
 if(e.i!==i){marcas=[];cultivar=0}
 e=fichas[i];modo=seccion;sku='planta.'+e.id;maceta=macetas[i];corte=false;cepellon=false;aislar=true;girar=enfermedad===0
 pose=p
 if(modo==='gestos'){
  sku=clip.id==='pellizcar'?'grano.'+e.id:clip.id==='sobre'?'semilla.'+e.id+'.temporada':clip.id==='girar'?'planta.'+e.id:clip.sku
  pose=4.45
 }
 if(modo==='salud')pose=6.25
 panel();await cargar()
}
function detener(){
 play=false;parado=false;sesion?.cancelar();sesion=null
 txt('play','Reproducir');txt('pausa','Pausar');txt('aviso','')
}
function enlace(s){
 $('miniatura').src=fotos[s];$('bajar').href=fotos[s];$('bajar').download=s+'.webp'
}
function panel(){
 $('visor').classList.toggle('impreso',modo==='catalogo'&&sku.startsWith('semilla.'))
 const o=porSku.get(sku),gesto=modo==='gestos',salud=modo==='salud',obj=modo==='catalogo'
 document.body.dataset.clave=obj?'':['F001','O001','F019','F030','X001','O021','O002'][e.i]
 document.body.dataset.variante=String(cultivar)
 for(let id of ['botanica','catalogo','salud','gestos'])on(id,modo===id)
 for(let i=0;i<fichas.length;i++)on('especie'+i,i===e.i&&!obj)
 txt('titulo',obj&&o.familia==='Sobres'?o.nombre.replace('Tomate cherry compacto','Tomate cherry'):gesto?clip.nombre:esPlanta()&&e.i===4?'Echeveria':o.nombre)
 txt('latin',esPlanta()?e.latin:o.material)
 txt('rubr',gesto?'Estudio de manos':obj?o.familia:'Herbario   /   0'+(e.i+1)+'   de   07')
 $('ref').hidden=!esPlanta();$('ref').href=e.referencia;$('fuente').hidden=!esPlanta();$('fuente').href=e.fuente
 $('corte').hidden=!esPlanta();on('corte',corte);txt('corte',corte?'Volver al suelo':'Ver raíces')
 enlace(sku)
 let html=''
 if(esPlanta()){
  if(salud){
   html+='<label for="sintoma">Causa de referencia</label><select id="sintoma">'+nombres.map((x,i)=>opt(i,x)).join('')+'</select><select aria-label="Intensidad" id="grado">'+grados.map((x,i)=>opt(i,x)).join('')+'</select>'
   if(elegirOrgano()&&enfermedad!==3)html+='<div class="flex"><button id="aislar">Hoja sola</button><button id="voltear">Ver envés</button></div>'
  }else{
   if(cultivares[e.i])html+='<select aria-label="Variedad de estudio" id="cultivar">'+cultivares[e.i].map((c,j)=>opt(j,'Variedad · '+c)).join('')+'</select>'
   const [accion,id,lim]=acciones[e.i]
   html+='<div class="flex"><button id="cosecha">'+accion+' · '+retirados()+'/'+lim+'</button><button id="reponer" title="Reiniciar ensayo">Reponer</button></div>'
   html+='<button id="acceso">Ver sobres de semillas</button>'
   html+='<label for="maceta">Probar en macetero</label><select id="maceta">'+favoritos.map(x=>opt(x.sku,x.nombre)).join('')+'</select><div class="flex"><button id="extraer">Cepellón</button><button id="variar">Otro ejemplar</button></div>'
  }
  html+='<div class="flex" id="atajos"><button id="verGiros">Vistas por etapa</button><button id="verMatriz">Síntomas</button></div>'
 }else if(gesto){
  txt('sub','Mano derecha');txt('descripcion','Contacto en '+clip.agarre+'. Apoyo en '+clip.apoyo+'. '+clip.cancelacion)
  html='<select id="clip" aria-label="Clip">'+clips.map(c=>opt(c.id,c.nombre)).join('')+'</select><select id="mano" aria-label="Tamaño de mano">'+opt(.86,'Mano pequeña')+opt(1,'Mano T1')+opt(1.14,'Mano grande')+'</select><button id="cancelar">Cancelar gesto</button><label><input id="rechazo" type="checkbox"> Ensayar rechazo de A</label>'
 }else{
  txt('sub',o.familia);txt('descripcion',o.estados.join(' · ')+'. '+o.pendiente+'.')
  html='<label for="modelo">Artículo</label><select id="modelo">'+opciones.filter(x=>x.familia===o.familia).map(x=>opt(x.sku,x.nombre)).join('')+'</select>'
  if(o.familia==='Sobres')html+='<div class="flex"><button id="anverso">Frente</button><button id="reverso">Dorso</button></div><button id="linea">Ver '+(o.linea==='temporada'?'Selección':'Temporada')+'</button><button id="planta">Volver a la planta</button>'
  if(['greda','basalto'].includes(o.tipo))html+='<button id="separar">'+(o.tipo==='greda'?'Apilar otra':'Separar plato')+'</button>'
  html+='<button id="volver">Abrir catálogo</button>'
 }
 if(modo==='botanica')html+='<button id="probarTodo">Ver presentaciones</button>'
 if(esPlanta())html+='<div class="flex"><button id="guardar">Fijar muestra</button><button id="restaurar">Recuperar</button></div>'
 if(salud)html+='<button id="historia">Ver en la planta</button>'
 if(gesto)html+='<button id="verContactos">Ver contactos</button>'
 html+='<select id="lod" aria-label="Detalle">'+['Macro','Mesa','Estante'].map((a,i)=>opt(i,'Detalle · '+a)).join('')+'</select>'
 $('ajustes').innerHTML=html
 if(esPlanta()){
  $('restaurar').disabled=!muestra
  click('guardar',()=>{
   muestra={i:e.i,retiros:retirados(),cultivar,pose,semilla,maceta,cepellon,corte,sintomas:structuredClone(parametros().sintomas)}
   $('restaurar').disabled=false;txt('aviso','Muestra SH-'+semilla+' fijada durante esta sesión.')
  })
  click('restaurar',async()=>{
   detener();e=fichas[muestra.i];modo='botanica';sku='planta.'+e.id
   ;({cultivar,pose,semilla,maceta,corte,cepellon}=muestra)
   cosechas.set(clave(),muestra.retiros);marcas=structuredClone(muestra.sintomas);panel();await cargar()
   txt('aviso','Se recuperó SH-'+semilla+' con sus marcas.')
  })
 }
 if(salud)click('historia',()=>{
  marcas=structuredClone(parametros().sintomas);modo='botanica';corte=enfermedad===3;panel();cargar()
 })
 if($('probarTodo'))click('probarTodo',()=>galeria('combinar'))
 if($('verContactos'))click('verContactos',()=>galeria('manos'))
 function cambio(id,val,fn){if($(id)){$(id).value=val;$(id).onchange=event=>fn(event.target.value)}}
 cambio('cultivar',cultivar,x=>{cultivar=+x;panel();cargar()})
 if($('cosecha')){
  $('cosecha').disabled=retirados()>=acciones[e.i][2]
  $('reponer').disabled=!retirados()
  click('cosecha',()=>{
   detener();pose=e.i===6?8:e.i===4?7.2:7
   if(e.i===2)corte=true
   cosechas.set(clave(),retirados()+1)
   panel();cargar()
   txt('aviso',e.i===6?'Se retiró un sector del disco maduro.':'Ensayo en madurez. Reponer restaura el ejemplar.')
  })
  click('reponer',()=>{detener();cosechas.delete(clave());panel();cargar()})
 }
 if($('acceso'))click('acceso',()=>producto('semilla.'+e.id+'.temporada'))
 if($('anverso')){
  for(let id of ['anverso','reverso'])click(id,()=>{auto=false;on('giro',false);atras=id==='reverso';vista.direccion(...posicion());sucio=true})
  click('linea',()=>producto(sku.replace(/(temporada|seleccion)$/,o.linea==='temporada'?'seleccion':'temporada')))
  click('planta',()=>elegir(fichas.findIndex(a=>a.id===o.especie)))
 }
 cambio('lod',detalle,x=>{detalle=+x;cargar(false)})
 cambio('sintoma',enfermedad,x=>{enfermedad=+x;girar=enfermedad===0;panel();cargar()})
 cambio('grado',nivel,x=>{nivel=+x;actualizarEtapa();cargar()})
 cambio('maceta',maceta,x=>{maceta=x;cepellon=corte=false;pose=Math.max(3,pose);panel();cargar()})
 cambio('modelo',sku,producto)
 cambio('clip',clip.id,x=>{clip=clips.find(c=>c.id===x);elegir(e.i,'gestos')})
 cambio('mano',tamano,x=>{tamano=+x;detener();cargar()})
 if(salud&&$('aislar')){
  on('aislar',aislar);on('voltear',girar)
  click('aislar',()=>{aislar=!aislar;panel();cargar()})
  click('voltear',()=>{girar=!girar;panel();cargar()})
 }
 if(esPlanta()){
  click('verGiros',()=>galeria('vueltas'));click('verMatriz',()=>galeria('sanidad'))
  if(!salud){
   on('extraer',cepellon)
   click('extraer',()=>{cepellon=!cepellon;corte=false;pose=Math.max(3,pose);panel();cargar()})
   click('variar',()=>{semilla++;marcas=[];panel();txt('aviso','');cargar()})
  }
 }
 if(gesto){
  $('rechazo').checked=rechazo;$('rechazo').onchange=()=>rechazo=$('rechazo').checked
  click('cancelar',()=>{if(sesion){sesion.cancelar();sesion.pausar(false);parado=false;play=true}else{pose=0;cargar()}})
 }
 if(obj){
  click('volver',()=>galeria())
  if($('separar')){on('separar',separar);click('separar',()=>{separar=!separar;panel();cargar()})}
 }
 const tramos=esPlanta()?['Semilla','Raíz','Brote','Pan','Cajón','Venta','Producción','Madurez','Final']:obj&&o.familia==='Sobres'?['Cerrado','Abierto']:gesto?['Inicio','Contacto','Salida']:o.familia==='Maceteros'?['Vacío','Probar mi planta']:['Inicial','En uso']
 $('fases').innerHTML=tramos.map((k,i)=>'<button data-p="'+(gesto?[0,3.2,8][i]:8*i/(tramos.length-1))+'">'+k+'</button>').join('')
 for(let b of $('fases').children)b.onclick=()=>salud&&+b.dataset.p<4?elegir(e.i,'botanica',+b.dataset.p):cambiarPose(+b.dataset.p)
 $('tiempo').min=salud?4:0
 txt('leyenda',gesto?'Ensayo sin inventario':obj?'Estado visual':'Poses de referencia')
 actualizarEtapa()
}
function actualizarEtapa(){
 const p=Math.round(pose)
 $('tiempo').value=pose
 txt('fase',esPlanta()?etapas[p]:modo==='gestos'?pose<3.2?'Aproximar':pose<6.5?'Contacto':'Retirar':sku.startsWith('semilla.')?(pose===0?'Sobre cerrado':pose>=7.99?'Sobre abierto':'Rasgando el sello'):pose>6.4?'En uso':'Modelo vacío')
 if(modo==='botanica'){
  txt('sub',p<3?'De semilla a brote':p===8?e.salida:p>5?e.madurez:'El plantín')
  txt('descripcion',p<3?e.semilla:e.adulta)
 }else if(modo==='salud'){
  txt('sub',nombres[enfermedad])
  txt('descripcion',['Colonias en el envés. Gira la hoja para revisar el brote.','Punteado y hebras entre zonas del limbo.','Focos blancos localizados.','Raíces oscurecidas y follaje decaído.','Palidez en el tejido más viejo.','El tejido joven aclara entre nervaduras.','Borde seco en la cara expuesta.','Entrenudos más largos. Compara la altura.','Un segundo brote compite por espacio.'][enfermedad]+(nivel===2?' Se muestra la recuperación.':'')+(ensayoVisual(e.i,enfermedad)?' Ensayo gráfico fuera de la compatibilidad de cultivo.':''))
 }
 for(let b of $('fases').children)b.classList.toggle('on',Math.round(+b.dataset.p)===p)
}
async function cambiarPose(t,manual=true){
 if(manual)detener()
 if(t<2.85&&modo==='botanica'&&cepellon){cepellon=false;on('extraer',false)}
 pose=Math.max(+$('tiempo').min,t);estado=pose/8
 actualizarEtapa()
 if(modo==='gestos'){await ejemplar.mostrar(estado);numeros();sucio=true}
 else await cargar()
}
async function producto(s){
 detener();atras=false;sku=s;modo='catalogo';separar=false;estado=pose=0
 if(s.startsWith('planta.'))return elegir(fichas.findIndex(x=>s==='planta.'+x.id))
 panel();await cargar()
}
function galeria(tipo='catalogo'){
 const normal=tipo==='catalogo',vistas=tipo==='vueltas',mezcla=tipo==='combinar',manos=tipo==='manos'
 const lista=manos?['Todos los gestos',...clips.map(c=>c.nombre)]:normal?['Todo',...new Set(manifiesto.map(o=>o.familia))]:fichas.map(e=>e.nombre)
 $('grupo').innerHTML=lista.map(x=>opt(x,x)).join('')
 $('grupo').value=manos?lista[0]:normal?'Todo':e.nombre
 $('buscar').value='';$('buscar').hidden=!normal
 txt('indice',mezcla?'Presentaciones':manos?'Contactos':normal?'Catálogo':vistas?'Vistas por etapa':'Revisión sanitaria')
 function llenar(){
  const grupo=$('grupo').value,tarjetas=$('tarjetas')
  tarjetas.replaceChildren()
  function agregar(nombre,sub,img,fn){
   let b=document.createElement('button')
   b.innerHTML=(img?'<img loading="lazy" alt="" src="'+img+'">':'')+'<b>'+nombre+'</b><small>'+sub+'</small>'
   if(!fn)b.disabled=true
   else b.onclick=()=>{$('libro').close();fn()}
   tarjetas.append(b)
  }
  if(mezcla){
   const item=fichas.find(a=>a.nombre===grupo)
   for(let o of favoritos)agregar(o.nombre,item.nombre,combinaciones.plantas[o.sku][item.i],async()=>{
    await elegir(item.i,'botanica',5);maceta=o.sku;panel();await cargar()
   })
  }else if(manos){
   for(let c of clips.filter(c=>grupo===lista[0]||c.nombre===grupo)){
    combinaciones.gestos[c.id].forEach((img,j)=>agregar(c.nombre,(j<3?'Pequeña':'Grande')+' · '+['Aproximar','Contacto','Retirar'][j%3],img,async()=>{
     clip=c;tamano=j<3?.86:1.14;await elegir(0,'gestos');await cambiarPose([.12,.58,.91][j%3]*8)
    }))
   }
  }else if(normal){
   let q=$('buscar').value.toLowerCase()
   for(let o of manifiesto)if((grupo==='Todo'||grupo===o.familia)&&(o.sku+' '+(o.skuComercial??'')+' '+o.nombre+' '+traducir(o.nombre)).toLowerCase().includes(q))
    agregar(o.nombre,(o.skuComercial??o.sku)+' · '+o.revision,fotos[o.sku],fotos[o.sku]?()=>producto(o.sku):null)
  }else{
   const especie=fichas.find(x=>x.nombre===grupo)
   const set=(vistas?vueltas:sanidad)['planta.'+especie.id]
   set.forEach((fila,j)=>fila.forEach((img,k)=>agregar(vistas?etapas[j]:nombres[j],vistas?['Frente','Derecha','Dorso','Izquierda','Cenital','Inferior'][k]:grados[k]+(ensayoVisual(especie.i,j)?' · Solo ensayo':''),img,async()=>{
    if(vistas){
     await elegir(especie.i,'botanica',j)
     corte=j<4||especie.i===2&&j>=6;panel();await cargar()
     vista.direccion(...direcciones[k])
    }else{
     enfermedad=j;nivel=k;await elegir(especie.i,'salud')
    }
   })))
  }
  txt('total',tarjetas.childElementCount+' fichas')
  $('libro').scrollTop=0
 }
 $('grupo').onchange=llenar;$('buscar').oninput=llenar
 llenar();$('libro').showModal()
}
for(let a of fichas){
 const b=document.createElement('button')
 b.id='especie'+a.i;b.title=a.nombre
 b.innerHTML='<img alt="" src="'+fotos['planta.'+a.id]+'"><span><b>'+['Lechuga','Tagete francés','Papa TPS','Tomate cherry','Echeveria','Lavanda','Girasol'][a.i]+'</b><small>'+a.latin+'</small></span>'
 b.onclick=()=>elegir(a.i,modo==='catalogo'?'botanica':modo,esPlanta()?pose:7)
 $('especies').append(b)
}
click('botanica',()=>elegir());click('salud',()=>elegir(e.i,'salud'));click('gestos',()=>elegir(e.i,'gestos'))
click('catalogo',()=>galeria());click('cerrar',()=>$('libro').close())
click('combinar',()=>galeria('combinar'));click('manos',()=>galeria('manos'))
click('giros',()=>galeria('vueltas'));click('matriz',()=>galeria('sanidad'))
click('corte',()=>{corte=!corte;cepellon=false;if(modo==='salud')aislar=false;panel();cargar()})
click('dia',()=>{noche=!noche;on('dia',noche);vista.luz(noche);$('visor').classList.toggle('oscuro',noche);sucio=true})
click('casa',async()=>{local=!local;on('casa',local);$('visor').classList.toggle('local',local);await vista.entorno(local);sucio=true})
click('giro',()=>{auto=!auto;on('giro',auto);parado=false;txt('pausa','Pausar')})
click('malla',()=>{wire=!wire;on('malla',wire);inspeccion()})
click('reset',()=>{vista.direccion(...posicion());sucio=true})
click('eje',()=>{vista.direccion(0,-1.568);sucio=true})
for(let id of ['mas','menos'])click(id,()=>{vista.cam.zoom=Math.min(96,Math.max(.16,vista.cam.zoom*(id==='mas'?1.38:1/1.38)));vista.cam.updateProjectionMatrix();sucio=true})
let revisionPar=0
async function paralelo(){
 const key=$('comparador').value
 const turnoPar=++revisionPar
 let modelo=await arte.instanciar(ficha(key,{semillaVisual:semilla+1,pose:esPlanta()?pose:7,abertura:1,
  variante:{estadoEnvase:'abierto'},corte:esPlanta()&&corte}))
 if(!comparar||revisionPar!==turnoPar){modelo.destruir();return}
 segundo?.destruir();segundo=modelo;bis.montar(modelo.raiz);sucio=true
}
$('comparador').onchange=paralelo
click('comparar',async()=>{
 comparar=!comparar;on('comparar',comparar)
 $('visor').classList.toggle('dos',comparar);$('doble').hidden=$('comparador').hidden=!comparar
 if(comparar){
  if(!bis){bis=visor($('doble'));bis.orbit.addEventListener('change',()=>sucio=true)}
  $('comparador').innerHTML=opciones.map(o=>opt(o.sku,o.nombre)).join('')
  $('comparador').value=sku.endsWith('.temporada')?sku.replace('.temporada','.seleccion'):sku.endsWith('.seleccion')?sku.replace('.seleccion','.temporada'):sku
  resize();await paralelo()
 }else{segundo?.destruir();segundo=null;resize()}
})
click('foto',()=>{
 vista.dibujar()
 const c=document.createElement('canvas'),a=$('lienzo')
 c.width=a.width*2;c.height=a.height*2
 const ctx=c.getContext('2d')
 ctx.fillStyle=noche?'#213b48':'#efeddd';ctx.fillRect(0,0,c.width,c.height)
 vista.ajustar(c.width,c.height);vista.dibujar();ctx.drawImage(a,0,0);resize()
 const link=document.createElement('a');link.download=sku+'-'+semilla+'.png';link.href=c.toDataURL();link.click()
 $('miniatura').src=link.href;$('bajar').href=link.href;$('bajar').download=link.download;sucio=true
})
$('tiempo').oninput=ev=>cambiarPose(+ev.target.value)
click('pausa',()=>{parado=!parado;sesion?.pausar(parado);txt('pausa',parado?'Reanudar':'Pausar')})
const entrada={async confirmar(cmd){
 const ok=!rechazo
 txt('aviso',ok?'Contacto confirmado en la demo · '+cmd.opId:'Contacto rechazado. Se retira la mano.')
 return {ok,codigo:ok?'OK':'INCOMPATIBLE'}
}}
click('play',()=>{
 if(play){detener();return}
 if(modo==='gestos'){
  sesion=secuencia(clip,entrada,{version:1,opId:'gesto-'+(++marca),revision:0,sede:'segunda-hoja',actor:'local',tipo:clip.tipo,payload:{id:sku}})
  pose=0;txt('aviso','Esperando contacto')
 }else if(pose>=6.99)pose=+$('tiempo').min
 play=true;parado=false;txt('play','Detener');txt('pausa','Pausar')
})
function escala(){
 const m=vista.escala*82,base=10**Math.floor(Math.log10(m)),d=[5,2,1].find(x=>base*x<=m)*base
 $('barra').style.width=(d/vista.escala)+'px'
 txt('unidad',real(d)+' · '+(vista.cam.zoom.toFixed(1))+'×')
}
async function animar(ms){
 requestAnimationFrame(animar)
 if(ocupa||!ejemplar||$('libro').open)return
 ocupa=true
 try{
  const dt=Math.min(.14,(ms-ultimo)*.001)
  if(dt<.03&&!sucio)return
  ultimo=ms
  if(play&&!parado){
   if(sesion){
    sesion.avanzar(dt*ritmo)
    const a=sesion.estado
    pose=a.fase*8;actualizarEtapa()
    await ejemplar.mostrar(a.fase,a.flujo,a.retirada)
    if(a.retirada>=1||a.fase>=1){numeros();play=false;txt('play','Reproducir');if(a.cancelado)txt('aviso',a.recibo?.ok?'Detenido tras confirmar.':'Gesto cancelado.')}
    sucio=true
   }else{
    await cambiarPose(Math.min(8,pose+dt*ritmo*(sku.startsWith("semilla.")?3.8:.45)),false)
    if(pose>=8){play=false;txt('play','Reproducir')}
   }
  }
  if(auto&&!parado){
   const p=vista.cam.position.sub(vista.orbit.target)
   p.applyAxisAngle(v(0,1,0),dt*.44).add(vista.orbit.target);sucio=true
  }
  if(esPlanta()&&!parado&&!play&&((modo==='salud'&&enfermedad<2)||marcas.some(s=>s.activo))){ejemplar.actualizar(parametros(),dt);sucio=true}
  if(sucio){vista.dibujar();if(comparar)bis.dibujar();escala();sucio=false}
 }finally{ocupa=false}
}
async function inicio(){
 resize()
 const init=location.hash.slice(1)
 if(porSku.has(init)&&fotos[porSku.get(init).sku])await producto(porSku.get(init).sku)
 else await elegir()
 requestAnimationFrame(animar)
 if(__PRUEBAS__)window.banco={clips,montarClip,anguloClip,fotografia,ficha,fichas,macetas,favoritos,direcciones,vista,elegir,producto,cargar,cambiarPose,get actual(){return ejemplar},arte,opciones,visor,medir}
}
inicio()
}
