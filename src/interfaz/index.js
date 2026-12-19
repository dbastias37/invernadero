import {especies,clave,inspeccion,hora,objetivo} from '../cultivo/index.js'
import {btn,modal,opciones,clp,esc,visor,vivas,nombre,consejo,marca,errores} from './papel.js'
import {estudio} from './visor.js'
import {tienda,pago,comparacion,pedidos,nuevoCarro} from './tienda.js'
import {plan,siembra,jardin,detalle,historial,libro,focos,proximo} from './cuaderno.js'
const normal={texto:100,hud:100,volumen:35,sensibilidad:100,contraste:false,quieto:false,
  teclas:{notebook:'KeyN',plantas:'KeyP',libro:'KeyH',accion:'KeyE',adelante:'KeyW',atras:'KeyS',izquierda:'KeyA',derecha:'KeyD'}}
const key='invernadero:02c:preferencias'
function valores(){
  try{return {...normal,quieto:matchMedia('(prefers-reduced-motion: reduce)').matches,...JSON.parse(localStorage.getItem(key))}}
  catch{return structuredClone(normal)}
}
function preferencias(a,d){
  const barra=(id,n,min,max)=>`<label>${n} · ${a[id]} %<input type="range" min="${min}" max="${max}" step="5" value="${a[id]}" data-pref="${id}"></label>`
  const check=(id,n)=>`<label><input type="checkbox" data-pref="${id}" ${a[id]?'checked':''}> ${n}</label>`
  return modal('Tu partida','Preferencias',`<div class="columnas"><div><h3>Accesibilidad</h3>
    ${barra('texto','Texto',90,140)}${barra('hud','Indicadores',85,145)}${check('contraste','Alto contraste')}${check('quieto','Reducir movimiento')}
    <h3>Audio</h3>${barra('volumen','Efectos',0,100)}</div>
    <div><h3>Controles</h3>${barra('sensibilidad','Cámara',30,180)}
    ${Object.entries(a.teclas).map(([k,v])=>btn('tecla:'+k,k+' · '+(d.tecla===k?'pulsa una tecla':v.replace('Key','')),'tecla')).join('')}
    </div></div>`,'ancha')
}
const horaActual=s=>{
  const min=Math.floor(hora(s.cultivo.seg)*60)
  return [Math.floor(min/60),min%60].map(n=>String(n).padStart(2,'0')).join(':')
}
const cliente=p=>({manojo:'Paula',flor:'Luz',papas:'Iván',racimo:'Fabián',hijuelo:'Mar',espiga:'Antonia'})[especies[p.especie].producto]
function salon(s){
  const l=s.logistica,lista=vivas(s).filter(p=>['reservada','exhibida'].includes(p.venta))
  return modal('Cartel · '+l.cartel,'La florería',`<div class="columnas"><div><h3>Recuperación</h3>
    ${l.tareas.map(t=>l.hechas.includes(t)?`<p>✓ ${t}</p>`:btn('tarea:'+t,t,'tecla')).join('')}
    ${btn('obra','Comprar materiales')}</div><div><h3>Vitrina</h3>
    ${lista.map(p=>`<p>${nombre(p)} · ${clp(l.precios[p.especie])}</p>
      ${l.cartel==='Abierto'||l.cartel==='Retiros'&&p.venta==='reservada'?btn('vender:'+p.id,'Cobrar a '+cliente(p),'principal'):
        p.venta==='reservada'?'Retiro acordado':!l.reserva?btn('reservar:'+p.id,'Acordar retiro con '+cliente(p)):''}`).join('')||'<p>Exhibe una planta propia, sana y arraigada.</p>'}
    <p>${btn('cartel:'+(l.cartel==='Cerrado'?'Abierto':'Cerrado'),l.cartel==='Cerrado'?'Abrir al público':'Cerrar y seguir trabajando','principal')}</p>
    ${l.reserva?btn('cartel:Retiros','Abrir para retiros')+btn('reprogramar','Reprogramar'):''}
    <p>${l.ventas.length} ventas · ${clp(l.ventas.reduce((n,v)=>n+v.precio,0))}</p>
    ${l.ventas.length?'Cata · «¿Ya se la llevaron? Entonces manda una foto del espacio que dejó».':''}
    </div></div>`,'ancha')
}
function principal(s){
  return `<section class="letrero"><div class="esmalte"><small>María Paz & Diego</small>
    ${marca}<h1>Segunda<br><em>Hoja</em></h1><div class="filete">✧</div>
    <div class="opciones">${s.logistica.perfil?btn('continuar','Continuar →','principal'):''}
    ${btn(s.logistica.perfil?'reinicio':'perfil','Nueva partida',s.logistica.perfil?'':'principal')}
    ${btn('preferencias','Preferencias')}${btn('recuperar','Recuperar partida')}</div>
    <small>Invernadero · Chile</small></div></section>`
}
function perfil(d){
  return modal('Antes de abrir','Tu primer día',`<div class="doble">${visor}<article>
    <label>Tu nombre<input maxlength="28" data-i="nombre" value="${esc(d.nombre)}"></label>
    ${opciones('cuerpo','Silueta',['Media','Estrecha','Ancha'],d.cuerpo)}
    ${opciones('tono','Tono de piel',['Arena','Miel','Canela','Cacao'],d.tono)}
    ${opciones('pelo','Pelo',['Moño','Corto','Cobrizo','Cano'],d.pelo)}
    ${opciones('ropa','Delantal',['Botella','Greda','Azul','Ciruela'],d.ropa)}
    ${opciones('accesorio','Accesorio',['Sin accesorio','Anteojos','Sombrero'],d.accesorio)}
    ${opciones('gesto','Gesto',['En reposo','Saludo','Decir que no'],d.gesto)}
    ${btn('comenzar','Entrar a la florería →','principal')}
    </article></div>`,'ancha')
}
function mundo(s,a){
  const l=s.logistica
  return `<div class="hud"><div class="barra"><strong>Segunda Hoja</strong><b data-hora>${horaActual(s)}</b>
    <span>${clp(l.saldo)}</span>${btn('local',l.cartel)}${btn('pausa','Pausa','','aria-label="Pausa"')}</div>
    <div class="mira"></div><div class="mirar" hidden></div>
    <div class="pie">${btn(...proximo(s),'principal')}
    <div>${[['notebook','Notebook'],['plantas','Plantas'],['libro','Cuaderno']].map(([id,t])=>
      btn(id,'<kbd>'+a.teclas[id].replace('Key','')+'</kbd> '+t)).join('')}${btn('local','Salón')}</div></div></div>`
}
function contenido(page,s,d,a){
  const l=s.logistica,p=s.cultivo.plantas[d.id]
  switch(page){
    case 'menu':return principal(s)
    case 'perfil':return perfil(d)
    case 'reinicio':return modal('Nueva partida','¿Volver a empezar?',`<p>La partida actual pasará al respaldo anterior.</p>${btn('perfil','Crear personaje')}`)
    case 'recuperar':return modal('Respaldo local','Recuperar partida',`<p>Vuelve al guardado anterior al último gesto confirmado.</p>${btn('restaurar','Restaurar respaldo','principal')}`)
    case 'preferencias':return preferencias(a,d)
    case 'pausa':return modal('Segunda Hoja','Pausa',`<div class="opciones">${btn('volver','Volver al juego','principal')}
      ${btn('preferencias','Preferencias y controles')}${btn('libro','Cuaderno')}${btn('salir','Guardar y volver al menú')}</div>`)
    case 'correo':return modal('Correo enviado · Respuesta automática','Fuera de oficina',`<p class="carta">Estaré fuera de la oficina a partir del lunes.</p>
      <p>Para temas urgentes, por favor contactar a la persona que contratemos para reemplazarme.</p><p>Para todo lo demás, también.</p>
      ${btn('volver','Levantar la vista →','principal')}`)
    case 'regreso':return modal('Segunda Hoja','De vuelta en el local',s.cultivo.resumen.map(n=>n.id?btn('ver:'+n.id,esc(n.texto),'capitulo'):`<p>${esc(n.texto)}</p>`).join('')+
      (l.reserva?'<p>Tienes un retiro para la próxima apertura.</p>':'')+btn('volver','Seguir trabajando','principal'))
    case 'mundo':return mundo(s,a)
    case 'notebook':return modal('Notebook de '+esc(l.perfil.nombre),'Escritorio',`<div class="escritorio">
      ${btn('tienda',marca+'<h3>Rama y Clavo</h3>Comprar insumos','principal')}
      <div>${btn('bodega','Bodega')+btn('local','Mi florería')+btn('pedidos','Pedidos')+btn('libro','Cuaderno')}</div></div>`)
    case 'tienda':return tienda(s,d)
    case 'cesta':return pago(l,d)
    case 'comparar':return comparacion(l,d)
    case 'pedidos':return pedidos(s)
    case 'bodega':return modal('Notebook · Inventario','Bodega',`<div class="filas">${Object.values(l.inventario).map(v=>
      `<div>${l.catalogo[v.sku].nombre} ${l.catalogo[v.sku].linea||''}<b>${v.cantidad} ${v.unidad}</b></div>`).join('')||'El mesón todavía está despejado.'}</div>`)
    case 'cata':return modal('Llamada entrante · Tu hermana','Cata',`<p class="carta">«¿Cuántas patas tiene el mesón que estás mirando?»</p>
      <p>Cuatro. Menos mal. El del aviso tenía tres.</p><p>Te mandé una caja con el vecino. No compres semillas todavía. Y ábrela por arriba, por favor.</p>
      ${btn('contestar','Ya, Cata. Por arriba.','principal')}`)
    case 'paquete':return modal('Entregado en recepción','De parte de Cata',`<div class="doble">${visor}
      <article><p class="carta">${l.regalo?'«La lavanda va lento. Por fin alguien en esta familia pone límites».':'¿Recepción? Si todavía no hay ni timbre.'}</p>
      ${l.regalo?'<p>Seis sobres, una regadera, una pala y tu cuaderno.</p>'+btn('irSemillero','Elegir un sobre','principal'):
        btn('abrir',d.solapas?'Sacar el papel y los sobres':'Cortar la cinta y abrir','principal')}</article></div>`,'ancha')
    case 'semillero':return siembra(s,d)
    case 'plantas':return jardin(s)
    case 'ver':return detalle(s,d,p)
    case 'historial':return historial(s,p,d)
    case 'libro':return libro(s,d)
    case 'local':return salon(s)
    case 'iluminacion':return focos(s,d)
  }
}

export function montarInterfaz({contenedor,juego,arte,entrada}){
  const a=structuredClone(valores()),visor3d=estudio(arte),abort=new AbortController()
  let d={...nuevoCarro(),nombre:'Paz',tono:1,cuerpo:0,pelo:0,ropa:0,accesorio:0,gesto:0,
    maceta:'macetero.greda.1000ml',disco:'no',componente:'N',equipo:'panel',nivel:'normal',par:0,horario:8}
  const ui=document.createElement('div'),aviso=document.createElement('div')
  ui.className='campana';aviso.setAttribute('role','status');aviso.className='aviso';aviso.hidden=true
  contenedor.append(ui,aviso)
  let pila=['menu'],ocupado=false,timer,audio,foco='',anterior='',movil
  const page=()=>pila.at(-1)
  function decir(texto){
    clearTimeout(timer);aviso.textContent=texto;aviso.hidden=false
    timer=setTimeout(()=>aviso.hidden=true,5000)
  }
  function tono(){
    if(!a.volumen||!window.AudioContext)return
    audio??=new AudioContext()
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='sine';o.frequency.value=495;g.gain.value=.00065*a.volumen
    g.gain.exponentialRampToValueAtTime(.00001,audio.currentTime+.16)
    o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.17)
  }
  const add=(el,t,fn)=>el.addEventListener(t,fn,{signal:abort.signal})
  function ir(dest,reiniciar=false){
    if(reiniciar)pila=dest==='menu'?['menu']:['mundo',...(dest==='mundo'?[]:[dest])]
    else if(pila.includes(dest))pila.length=pila.indexOf(dest)+1
    else pila.push(dest)
    render()
  }
  function volver(){
    if(d.tecla){d.tecla=null;render();return}
    if(page()==='mundo')return ir('pausa')
    if(pila.length>1){pila.pop();render()}
  }
  function enfocar(s,id){
    const p=s.cultivo.plantas[id]
    if(!p)return
    d.id=id;d.organo=false;d.destino=null;ir('ver')
  }
  function guardarPreferencias(){
    try{localStorage.setItem(key,JSON.stringify(a))}catch{decir('Las preferencias durarán esta sesión.')}
  }
  function render(){
    const s=juego.leer(),pag=page(),l=s.logistica
    const previo=pag===anterior?document.activeElement:null
    const pos=previo?.selectionStart,scroll=ui.querySelector('.lista')?.scrollTop
    anterior=pag;visor3d.limpiar();foco='';clearTimeout(movil)
    ui.dataset.vista=pag;ui.classList.toggle('contraste',a.contraste);ui.classList.toggle('quieto',a.quieto)
    ui.style.setProperty('--texto',a.texto/100);ui.style.setProperty('--hud',a.hud/100)
    ui.innerHTML=contenido(pag,s,d,a)
    const canvas=ui.querySelector('.visor canvas'),foto=ui.querySelector('.foto canvas')
    const quieto=a.quieto
    const ver=(canvas,obj,params={})=>visor3d.ver(canvas,obj,{quieto,...params}).catch(e=>{console.error(e);decir('No se pudo abrir el visor.')})
    if(canvas){
      if(pag==='perfil')ver(canvas,{sku:'persona',variante:d})
      if(pag==='paquete')ver(canvas,{sku:'paquete',variante:{abierta:d.solapas}})
      if(pag==='ver')ver(canvas,{...s.cultivo.plantas[d.id],acercar:d.organo,variante:{mano:!!s.cultivo.plantas[d.id].enMano}},{detalle:true})
      if(pag==='semillero')ver(canvas,{sku:d.lote})
      if(pag==='tienda'){
        const item=l.catalogo[d.sku],obj={sku:d.sku,id:'visor',variante:{color:d.color},semillaVisual:74129}
        ver(canvas,obj,{planta:item.tipo?s.cultivo.plantas[d.prueba]:null})
        ver(foto,obj,{foto:true,planta:item.tipo?{sku:'planta.tagetes_patula'}:null})
      }
    }
    entrada.capturar(pag==='mundo'?'mundo':canvas?'visor':'menu')
    entrada.vista?.({pagina:pag,portada:pila[0]==='menu',pausa:pila.includes('pausa'),ajustes:a})
    let target=Array.from(ui.querySelectorAll('button,input,select')).find(el=>
      (el.dataset.i&&el.dataset.i===previo?.dataset.i)||(el.dataset.a&&el.dataset.a===previo?.dataset.a)||
      (el.dataset.pref&&el.dataset.pref===previo?.dataset.pref))
    if(pag!=='mundo'){
      target??=ui.querySelector('button:not(.cerrar),input,select')||ui.querySelector('button')
      target?.focus({preventScroll:true})
      if(pos!=null&&target?.type==='search')target.setSelectionRange(pos,pos)
    }
    const lista=ui.querySelector('.lista')
    if(lista&&scroll)lista.scrollTop=scroll
    if(lista)lista.querySelector('.elegido')?.scrollIntoView({block:'nearest'})
  }
  const enviar=async(tipo,payload={})=>{
    const s=juego.leer()
    const r=await juego.enviar({version:1,actor:'local',tipo,payload,sede:s.sede,revision:s.revision,
      opId:crypto.randomUUID()})
    if(!r.ok)throw Error(errores[r.codigo]||r.codigo)
    return r
  }
  async function pulsar(valor){
    const [op,id]=valor.split(':'),s=juego.leer(),l=s.logistica,p=s.cultivo.plantas[d.id]
    const construir=(lista)=>lista.map(([sku,cantidad=1])=>({sku,cantidad}))
    const linea=()=>({sku:d.sku,cantidad:d.cantidad,variante:{color:d.color}})
    const elegir=sku=>{d.sku=sku;d.prueba='';d.cantidad=1}
    const retomar=async()=>{
      const antes=juego.leer().cultivo.ultimoUTC
      await entrada.reanudar?.()
      ir(antes&&Date.now()-antes>=5000?'regreso':'mundo',true)
    }
    if(op==='v'){ui.querySelector('.visor canvas')?.accion?.(id);return}
    switch(op){
      case 'volver':volver();return
      case 'tecla':d.tecla=id;break
      case 'comenzar':{
        const {nombre,tono,cuerpo,pelo,ropa,accesorio}=d
        if(l.perfil)await enviar('nueva')
        await enviar('perfil',{perfil:{nombre:nombre.trim()||'Paz',tono,cuerpo,pelo,ropa,accesorio}})
        Object.assign(d,nuevoCarro(),{id:null,solapas:false,pagina:null,destino:null})
        await entrada.reanudar?.();ir('correo',true);return
      }
      case 'continuar':return retomar()
      case 'restaurar':await enviar('recuperar');return retomar()
      case 'salir':await entrada.guardar?.();ir('menu',true);return
      case 'grupo':d.grupo=id;d.q='';d.filtro='todos';elegir(null);break
      case 'sku':elegir(id);break
      case 'elegir':d.grupo='Todo';d.q='';d.filtro='todos';elegir(id);volver();return
      case 'comparativa':
        if(d.comparar.includes(d.sku))d.comparar=d.comparar.filter(k=>k!==d.sku)
        else if(d.comparar.length<3)d.comparar.push(d.sku)
        else decir('Puedes comparar hasta tres artículos.')
        break
      case 'mas':d.cantidad=Math.min(99,d.cantidad+1);break
      case 'menos':d.cantidad=Math.max(1,d.cantidad-1);break
      case 'agregar':d.carro.push(linea());d.cantidad=1;decir('Agregado a la cesta.')
        if(d.carro.length>=2&&!l.llamada)return ir('cata')
        break
      case 'directa':case 'cesta':d.directa=op==='directa'?[linea()]:null;ir('cesta');return
      case 'inicioCompra':d.directa=construir([['mesa'],['bandeja'],['fino']]);ir('cesta');if(!l.llamada)ir('cata');return
      case 'obra':
        d.directa=construir([['kit'],['mineral'],['limpieza'],['pintura'],[d.maceta,6],['collar'],['repisa']].filter(([k])=>!l.inventario[k]))
        if(!d.directa.length)return ir('notebook')
        ir('cesta');return
      case 'quitar':(d.directa??d.carro).splice(Number(id),1);break
      case 'contestar':await enviar('llamada');volver();return
      case 'pagar':{
        const renglones=d.directa??d.carro
        if(!renglones.length)return
        await enviar('comprar',{renglones})
        if(!d.directa)d.carro=[]
        d.directa=null;pila.pop();ir('pedidos')
        if(!l.llamada)ir('cata')
        return
      }
      case 'recibir':case 'devolver':await enviar(op,{pedido:id});decir(op==='recibir'?'Pedido en bodega.':'Devolución confirmada.');break
      case 'armar':await enviar('armar');ir(l.llamada?'paquete':'cata',true);return
      case 'abrir':
        if(d.solapas){await enviar('abrir_paquete');d.solapas=false}
        else d.solapas=true
        break
      case 'irSemillero':ir('semillero',true);return
      case 'ver':enfocar(s,id);return
      case 'pagina':d.pagina=id;break
      case 'preparar':case 'llenar':case 'hidratar':case 'sembrar':{
        const a=plan(s,d,page()==='ver'?p:null)
        if(op==='preparar')await enviar('preparar',a.preparar)
        else if(op==='sembrar'){
          const nueva='planta-'+(Object.keys(s.cultivo.plantas).length)
          await enviar('sembrar',{id:nueva,lote:d.lote,destino:a.destino,profundidadMm:a.f.mm[0]})
          d.destino=null;decir(a.f.nombre+' · Semilla plantada.');ir('plantas',true);return
        }else await enviar('regar',op==='llenar'?a.llenar:a.riego)
        break
      }
      case 'extraer':case 'asentar':case 'cancelar':case 'producir':
        await enviar('trasplantar',{id:d.id,accion:op,collar:'collar',insumo:'base',
          destino:op==='asentar'?plan(s,d,p).destino:undefined});break
      case 'cosechar':case 'exhibir':await enviar(op,{id:d.id});ir('plantas',true);return
      case 'llenarRegadera':{
        const ml=4000-s.cultivo.depositos.regadera.agua
        if(ml>0)await enviar('regar',{accion:'llenar',ml})
        break
      }
      case 'regar':case 'vaciar':{
        const m=s.cultivo.medios[clave(p.ubicacion)]
        const ml=m.volumen*.003*objetivo(especies[p.especie],m.tipo)-m.agua
        if(op==='regar'&&ml<=0){decir('Ya hay suficiente agua.');return}
        await enviar('regar',{destino:p.ubicacion,accion:op,ml:Math.min(4000,ml)});break
      }
      case 'nutrir':await enviar(op,{id:p.id,componente:d.componente,insumo:'abono'});break
      case 'aislar':case 'prevenir':
        await enviar('tratar',{id:p.id,accion:op==='aislar'&&p.aislada?'reintegrar':op});break
      case 'diagnostico':case 'lote':{
        const r=inspeccion(p)
        const ids=op==='lote'?vivas(s).filter(q=>q.ubicacion.soporte===p.ubicacion.soporte&&q.problemas[r.tipo]&&
          !q.problemas[r.tipo].tratado&&!!q.problemas[r.tipo].confirmado===!!r.confirmado).map(q=>q.id):[p.id]
        await enviar('tratar',{ids,tipo:r.tipo,accion:r.confirmado?r.manejo:'revisar',insumo:'abono'})
        d.organo=!r.confirmado;render()
        decir(!r.confirmado?r.nombre+' · '+r.senal:'En recuperación. '+r.riesgo+'.');return
      }
      case 'tarea':await enviar('restaurar',{tarea:id});break
      case 'cartel':await enviar('cartel',{modo:id});break
      case 'reservar':case 'vender':await enviar(op,{id,cliente:cliente(s.cultivo.plantas[id])});break
      case 'reprogramar':await enviar(op,{id:l.reserva.id});break
      case 'luz':{
        const celdas=[0,1].map(fila=>clave({sede:s.sede,soporte:'cajon-01',fila,columna:+d.par}))
        if(!celdas.some(k=>s.cultivo.medios[k]))throw Error('Prepara primero esa columna en el cajón.')
        await enviar('iluminar',{id:'foco-'+d.par,nivel:d.nivel,equipo:d.equipo,inicio:+d.horario,fin:+d.horario+8,celdas})
        decir('Horario guardado.');break
      }
      default:ir(op);return
    }
    render()
  }
  async function activar(valor){
    if(ocupado)return
    ocupado=true;aviso.hidden=true
    try{tono();await pulsar(valor)}
    catch(e){decir(e.message);render()}
    finally{ocupado=false}
  }
  add(ui,'click',e=>{
    e.stopPropagation()
    const b=e.target.closest('[data-a]')
    if(b&&e.detail<=1)activar(b.dataset.a)
  })
  for(const t of ['pointerdown','mousedown','mouseup','pointerup','wheel'])add(ui,t,e=>e.stopPropagation())
  add(ui,'input',e=>{
    const el=e.target,{i,pref}=el.dataset
    if(pref){
      a[pref]=el.type==='checkbox'?el.checked:+el.value;guardarPreferencias()
      ui.style.setProperty('--texto',a.texto/100);ui.style.setProperty('--hud',a.hud/100)
      return
    }
    if(!i)return
    d[i]=['cuerpo','tono','ropa','pelo','accesorio','gesto'].includes(i)?+el.value:el.value
    if(i==='lote')d.destino=null
    if(i!=='nombre')render()
  })
  add(ui,'change',e=>{if(e.target.dataset.pref)render()})
  add(window,'keydown',e=>{
    if(ui.inert)return
    if(e.code==='Escape'){e.preventDefault();if(!e.repeat)volver();return}
    if(d.tecla){
      e.preventDefault()
      if(!/^(Key[A-Z]|Digit[0-9])$/.test(e.code))return decir('Elige una letra o un número.')
      const otra=Object.keys(a.teclas).find(k=>a.teclas[k]===e.code)
      if(otra)a.teclas[otra]=a.teclas[d.tecla]
      a.teclas[d.tecla]=e.code;d.tecla=null;guardarPreferencias();render();return
    }
    if(page()!=='mundo'&&e.key==='Tab'){
      const lista=Array.from(ui.querySelectorAll('button,input,select,a,canvas[tabindex]'))
      const i=lista.indexOf(document.activeElement)
      if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===lista.length-1)){e.preventDefault();lista[e.shiftKey?lista.length-1:0]?.focus()}
    }
    if(page()!=='mundo'||e.repeat)return
    const op=Object.keys(a.teclas).find(k=>a.teclas[k]===e.code)
    if(['notebook','plantas','libro'].includes(op))activar(op)
    if(op==='accion'&&foco)activar(foco)
  })
  const dejarFoco=entrada.mirar?.(v=>{
    if(v===foco)return
    foco=v;clearTimeout(movil)
    const el=ui.querySelector('.mirar')
    if(!el)return
    el.hidden=true
    if(!v)return
    movil=setTimeout(()=>{
      const p=juego.leer().cultivo.plantas[v.split(':')[1]]
      el.textContent=a.teclas.accion.replace('Key','')+' · '+(p?nombre(p)+' · '+consejo(p):
        ({notebook:'Abrir notebook',local:'Ver el cartel',semillero:'Sembrar',plantas:'Mirar el cajón'})[v])
      el.hidden=false
    },250)
  })
  const dejar=juego.suscribir((s,eventos)=>{
    if(ocupado)return
    if(eventos.some(e=>e.tipo==='fase_lista'||e.tipo==='riesgo_detectado')&&['mundo','plantas','ver'].includes(page()))render()
    if(page()==='pedidos'&&Object.values(s.logistica.pedidos).some(p=>p.estado==='en camino'&&p.llega>=s.cultivo.seg-2))render()
    const h=ui.querySelector('[data-hora]')
    if(h)h.textContent=horaActual(s)
  })
  add(document,'visibilitychange',()=>{if(!document.hidden&&page()==='mundo')entrada.volver?.().then(()=>ir('regreso'))})
  render()
  if(juego.sinGuardado)decir('El navegador no permite guardar. Esta partida es temporal.')
  return ()=>{abort.abort();clearTimeout(timer);clearTimeout(movil);dejar();dejarFoco?.();visor3d.destruir();audio?.close()
    ui.remove();aviso.remove();entrada.capturar('mundo')}
}
