import {especies,inspeccion,clave,humedad,objetivo,fuentes,pares} from '../cultivo/index.js'
import {btn,modal,select,clp,tiempo,visor,vivas,nombre,fase,consejo,esc} from './papel.js'
const loc=(s,soporte,columna=0,fila=0)=>({sede:s.sede,soporte,columna,fila})
const tiene=(l,k)=>l.inventario[k]?.cantidad>0
export function proximo(s){
  const l=s.logistica
  if(!l.inventario.mesa){
    if(Object.values(l.pedidos).some(p=>p.estado==='en camino'))return ['pedidos','Recibir tu pedido']
    return ['notebook','Comprar el mesón y la bandeja']
  }
  if(!l.mesa)return ['armar','Instalar el mesón']
  if(!l.llamada)return ['cata','Contestar a Cata']
  if(!l.regalo)return ['paquete','Abrir el regalo de Cata']
  if(Object.values(l.pedidos).some(p=>p.estado==='en camino'&&p.llega<=s.cultivo.seg))return ['pedidos','Recibir un pedido disponible']
  const p=vivas(s).find(p=>!p.rescate&&(p.enMano||p.espera&&p.venta!=='exhibida'&&p.venta!=='reservada'))
  if(p)return ['ver:'+p.id,nombre(p)+' · '+fase(p)]
  if(!vivas(s).some(p=>!p.rescate))return ['semillero','Preparar una siembra']
  if(!tiene(l,'kit')&&Object.values(l.pedidos).some(p=>p.estado==='en camino'&&p.renglones.some(r=>r.sku==='kit')))return ['pedidos','Revisar el pedido del cajón']
  if(!tiene(l,'kit'))return ['obra','Preparar el cajón y la tienda']
  if(l.hechas.length<l.tareas.length)return ['local','Recuperar el salón']
  return ['plantas','Revisar las plantas']
}
export function plan(s,d,p){
  const {cultivo:c,logistica:l}=s
  const lote=l.lotes[d.lote],id=p?.especie??lote?.especie,f=especies[id]
  if(!f)return null
  const tipo=!p?'alveolo':p.espera==='lista_para_cajon'?'cajon':'maceta'
  const usado=u=>vivas(s).some(q=>clave(q.ubicacion)===clave(u)||q.enMano&&clave(q.enMano.desde)===clave(u))
  const lugares=Array.from({length:tipo==='alveolo'?12:tipo==='cajon'?6:1},(_,i)=>
    tipo==='maceta'?loc(s,'maceta-'+p.id):loc(s,tipo==='alveolo'?'bandeja-01':'cajon-01',i%3,Math.floor(i/3)))
  const destinos=lugares.filter(u=>{
    const m=c.medios[clave(u)]
    return !usado(u)&&(!m||!m.volumen||!p||m.medio===(f.mineral?'mineral':'base'))
  })
  const destino=destinos.find(u=>clave(u)===d.destino)??destinos[0]
  if(!destino)return {f,tipo,html:'No queda una celda compatible libre. Revisa los trasplantes pendientes.'}
  const m=c.medios[clave(destino)],disco=d.disco==='si',maceta=d.maceta
  const preparado=m?.volumen>0&&m.volumen===m.capacidad-({alveolo:0,cajon:50,maceta:300})[tipo]
  const [a,b]=tipo==='alveolo'?f.germen:f.agua
  const agua=m?humedad(m)*100:0
  const ml=m?Math.max(0,m.volumen*.003*objetivo(f,tipo)-m.agua):0
  const deposito=tipo==='cajon'?'balde':'regadera',dep=c.depositos[deposito]
  const sel=tipo==='maceta'?select('maceta','Macetero',Object.values(l.catalogo).filter(a=>a.tipo&&a.tipo!=='trenza')
    .map(a=>[a.sku,a.nombre+' · '+(l.inventario[a.sku]?.cantidad??0)+' en bodega']),maceta):
    select('destino',tipo==='alveolo'?'Alvéolo':'Cajón',destinos.map(u=>[clave(u),'Fila '+(u.fila+1)+' · Columna '+(u.columna+1)]),clave(destino))
  const preparar={destino,tipo,especie:id,disco,maceta,capacidad:l.catalogo[maceta]?.capacidad,
    insumo:p?'base':disco?'disco':'fino',mineral:'mineral'}
  let accion
  if(!preparado)accion=btn('preparar','Preparar y revisar drenaje','principal')
  else if(agua<a)accion=dep.agua<ml?btn('llenar','Llenar '+deposito+' en la llave','principal'):
    btn('hidratar','Humedecer · '+Math.round(ml*10)/10+' mL','principal')
  else if(agua>b)accion='Espera a que se seque un poco antes de continuar.'
  else if(!p)accion=btn('sembrar',f.gesto+' y sembrar','principal')
  else accion=p.enMano?btn('asentar','Asentar el cepellón','principal'):btn('extraer','Extraer con la pala','principal')
  const html=`${sel}${!p&&!preparado?select('disco','Medio',[['no','Mezcla fina'],['si','Disco']],d.disco):''}
    <p>${preparado?'Salida libre · '+Math.round(agua)+' % de humedad':!p?'Una semilla por celda':f.fases[3].medio} · Objetivo ${a}–${b} %</p>
    ${accion} ${p?.enMano?btn('cancelar','Devolver al origen'):''}`
  return {f,tipo,destino,preparar,riego:{destino,ml,deposito},llenar:{accion:'llenar',deposito,ml:dep.capacidad-dep.agua},html}
}
export function siembra(s,d){
  const l=s.logistica,lotes=Object.values(l.lotes).filter(a=>a.cantidad>0)
  if(!lotes.some(a=>a.id===d.lote))d.lote=lotes[0]?.id
  const a=plan(s,d)
  if(!l.mesa||!lotes.length||!a)return modal('Almácigo','El primer sobre',btn(...proximo(s),'principal')+' '+btn('notebook','Abrir notebook'))
  return modal('La primera hoja · Semillero',a.f.nombre,`<div class="doble">${visor}<article>
    ${select('lote','Sobre',lotes.map(v=>[v.id,especies[v.especie].nombre+' · '+(v.linea==='seleccion'?'Selección':'Temporada')+' · '+v.cantidad]),d.lote)}
    <p>${a.f.gesto} · ${a.f.mm.join('–')} mm. Al cajón en ${tiempo(a.f.alCajon)} de juego.</p>
    ${a.html}<p>${btn('notebook','Ver insumos')}</p></article></div>`,'ancha')
}
export function jardin(s){
  const {cultivo:c}=s
  return modal('Invernadero · Mesón','Mis plantas',`<div class="filas">${vivas(s).map(p=>
    btn('ver:'+p.id,`<span>${nombre(p)} · ${p.rescate?'Rescate':p.id}<i>${p.ubicacion.soporte} · ${consejo(p)}</i></span><b>${fase(p)} ›</b>`)).join('')}</div>
    ${btn('semillero','Sembrar','principal')} ${btn('iluminacion','Luz y energía')}
    ${Object.values(c.cosechas).map(k=>`<p>${k.producto} · ${k.origen}</p>`).join('')}`,'ancha')
}
export function detalle(s,d,p){
  const {cultivo:c,logistica:l}=s
  const f=especies[p.especie],r=inspeccion(p),m=p.enMano?.bola??c.medios[clave(p.ubicacion)]
  let accion=''
  if(r&&!p.enMano){
    const compatibles=vivas(s).filter(q=>q.ubicacion.soporte===p.ubicacion.soporte&&q.problemas[r.tipo]&&!q.problemas[r.tipo].tratado&&!!q.problemas[r.tipo].confirmado===!!r.confirmado)
    accion=`<small>${r.organo} · ${r.confirmado?r.nombre:'Señal por confirmar'}</small>
      <p>${r.confirmado?r.senal:'Aún falta revisar de cerca.'}</p>${r.tratado?'Dos revisiones sin foco cierran el caso.':
      btn('diagnostico',r.confirmado?r.accion:r.revision,'principal')}
      ${!r.tratado&&compatibles.length>1?btn('lote','Aplicar al grupo compatible · '+compatibles.length):''}`
  }else if(p.espera==='lista_para_cajon'||p.espera==='lista_para_enmacetar'||p.enMano){
    accion=plan(s,d,p).html
    if(p.espera==='lista_para_enmacetar'&&!p.enMano)accion+=`<p>${btn('producir','Dejar en tierra · '+f.producto)}</p>`
  }else if(p.espera==='lista_cosecha')accion=btn('cosechar','Recoger '+f.producto,'principal')
  else if(p.espera==='apta_venta'&&!p.rescate){
    accion=p.venta==='exhibida'||p.venta==='reservada'?btn('local','Ir al cartel'):btn('exhibir','Exhibir · '+clp(l.precios[f.id]),'principal')
  }else if(p.indice>=5)accion=btn('extraer','Pasar a maceta')
  const fila=`<small>${p.ubicacion.soporte} · ${fase(p)}</small><h3>${consejo(p)}</h3>${accion}`
  return modal('Inspección · '+p.id,nombre(p),`<div class="doble">${visor}
    <article>${fila}
    <dl><div><dt>Humedad</dt><dd>${Math.round(p.humedad01*100)} %</dd></div>
    <div><dt>Luz del día</dt><dd>${(p.dli??m.sol).toFixed(1)} mol/m²</dd></div>
    <div><dt>Salud</dt><dd>${Math.round(p.salud)} / 100</dd></div></dl>
    <div class="botones">${btn('v:organo','Ver envés')}${btn('historial','Historial y cuidados')}
    ${btn('notebook','Insumos')}</div></article></div>`,'ancha')
}
export function historial(s,p,d){
  const c=s.cultivo,m=p.enMano?.bola??c.medios[clave(p.ubicacion)],f=especies[p.especie]
  const dep=c.depositos.regadera
  return modal('Ficha · '+nombre(p),'Cuidados',`<p>${consejo(p)}</p>
    <p>Edad ${Math.floor(p.edadSeg)} s · Desarrollo ${Math.floor(p.desarrolloSeg)} s · Espera ${Math.floor(p.esperaSeg)} s</p>
    <p>Agua ${m.agua.toFixed(1)} mL · Plato ${m.plato.toFixed(1)} mL · Aire ${Math.round(m.aire)} % · ${m.temp} °C
    <br>N / P / K / micro · ${[m.N,m.P,m.K,m.micro].map(Math.round).join(' / ')} · pH ${m.ph.toFixed(1)}</p>
    <p>Regadera · ${Math.round(dep.agua)} mL</p>
    ${p.enMano?'Asienta el cepellón primero.':`<div class="botones">${btn('llenarRegadera','Llenar 4 L')}${btn('regar','Regar a la marca')}${btn('vaciar','Vaciar plato')}
      ${btn('aislar',p.aislada?'Volver al grupo':'Aislar')}${btn('prevenir','Prevenir y limpiar')}</div>
      ${select('componente','Reserva a reponer',['N','P','K','micro'].map(k=>[k,k]),d.componente)} ${btn('nutrir','Usar una ficha nutritiva')}`}
    <p>${f.cuidado}</p>
    <ol>${p.historial.map(h=>`<li>${Math.floor(h.seg)} s · ${esc(h.texto.replaceAll('_',' '))}</li>`).join('')}</ol>`)
}
export function libro(s,d){
  const l=s.logistica,f=especies[d.pagina]
  const conocidos=Object.values(especies).filter(f=>Object.values(l.lotes).some(a=>a.especie===f.id)||Object.values(s.cultivo.plantas).some(p=>p.especie===f.id))
  const ps=Object.values(s.cultivo.plantas).filter(p=>p.especie===d.pagina)
  return modal('Cuaderno de bolsillo · Invernadero','Lo que creció aquí',`<div class="libro"><div>
    ${btn('pagina:','La primera hoja','capitulo')}
    ${conocidos.map(f=>btn('pagina:'+f.id,f.nombre,'capitulo')).join('')}
    <p>${conocidos.length} de 6 especies conocidas</p></div><article>
    ${f?`<h3>${f.nombre}</h3><i>${f.latin}</i><h4>En la naturaleza</h4><p>${f.naturaleza}</p>
      ${f.fuentes.map(k=>`<a href="${fuentes[k]}" target="_blank" rel="noopener noreferrer">Fuente ${k} ↗</a>`).join(' · ')}
      <h4>En este juego</h4><p>${f.gesto}. Germinación ${f.germen.join('–')} %. Luego ${f.agua.join('–')} % y ${f.luz.join('–')} mol/m².</p>
      <p>Al cajón en ${tiempo(f.alCajon)}. Venta joven en ${tiempo(f.venta)}. ${f.hitos.map(([k,t])=>k+' a los '+t+' min').join(', ')}.</p>
      <p>${ps.length?'Cultivadas · '+ps.length:'Sobre adquirido'} · ${ps.filter(p=>p.cortes).length} con cosecha · ${ps.filter(p=>p.venta==='vendida').length} vendidas</p>
      ${ps.filter(p=>!p.final).map(p=>btn('ver:'+p.id,'Ver '+p.id)).join(' ')}`:
    `<h3>La primera hoja</h3><p>Desde el notebook compra el kit inicial. Abre el pedido en la vereda y recoge la caja que Cata envió desde Concepción. Instala el mesón negro en el invernadero, deja la caja encima y ábrela.</p>
    <p>Elige lechuga y lavanda en dos celdas. Prepara la mezcla, llena la regadera y humedece. Cada sobre te guía con la profundidad.</p>
    <p>Mientras crecen, encarga el cajón y los materiales del salón. Primero prepara el destino. Cuando el pan de tierra salga entero, usa la pala y asienta la planta.</p>
    <p>Después elige entre macetero y producción. Para inaugurar, exhibe una planta sana y termina las tareas del cartel.</p>
    <p>Al volver, tus plantas esperan tu mano. Puedes cerrar la tienda y seguir cultivando.</p>`}
    </article></div>`,'ancha')
}
export function focos(s,d){
  const c=s.cultivo
  return modal('Luz del invernadero','Un foco por pareja',`<p>Las dos celdas comparten el flujo. Revisa la claridad y deja un período de oscuridad.</p>
    ${select('par','Columna del cajón',pares(3,2).map((a,i)=>[i,'Columna '+(i+1)+' · ambas filas']),d.par)}
    ${select('equipo','Equipo',[['hps','Reflector MH/HPS'],['regleta','Panel digital'],['panel','LED adaptativo'],['pinza','Luz de pinza']],d.equipo)}
    ${select('nivel','Potencia',['apagada','baja','normal','alta'].map(k=>[k,k]),d.nivel)}
    ${select('horario','Horario del cielo',[[8,'08 a 16 h'],[10,'10 a 18 h'],[14,'14 a 22 h']],d.horario)}
    <p>Usados · ${c.kWh.toFixed(3)} kWh · ${clp(Math.round(c.kWh*220))} de referencia</p>
    ${btn('luz','Aplicar horario','principal')} ${btn('notebook','Buscar equipos')}`)
}
