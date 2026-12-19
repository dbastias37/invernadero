import {especies} from '../cultivo/index.js'
import {esc,btn,modal,select,clp,tiempo,visor,cerrar,vivas} from './papel.js'
export const nuevoCarro=()=>({grupo:'Todo',q:'',orden:'nombre',sku:'mesa',color:'Natural',cantidad:1,carro:[],comparar:[],filtro:'todos'})
export const total=(l,carro)=>carro.reduce((t,r)=>t+l.catalogo[r.sku].precio*r.cantidad,0)
export const linea=a=>a.linea==='seleccion'?'Selección':a.linea==='temporada'?'Temporada':''
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const ficha=(n,v)=>`<div><dt>${n}</dt><dd>${v}</dd></div>`
export function tienda(s,d){
  const l=s.logistica,items=Object.values(l.catalogo),grupos=['Todo',...new Set(items.map(a=>a.grupo))]
  const lista=items.filter(a=>(d.grupo==='Todo'||a.grupo===d.grupo)&&
    normal(a.nombre+' '+linea(a)+' '+a.grupo).includes(normal(d.q))&&
    (d.filtro==='todos'||(d.filtro==='rapido'?a.plazo===0:a.precio<10000)))
  if(d.orden==='precio')lista.sort((a,b)=>a.precio-b.precio)
  if(d.orden==='az')lista.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))
  const a=lista.find(a=>a.sku===d.sku)??lista[0]
  d.sku=a?.sku
  const f=especies[a?.especie]
  const precio=a?.precio*d.cantidad
  const variantes=items.filter(b=>a?.especie?b.especie===a.especie:a?.tipo&&b.tipo===a.tipo)
  const n=d.carro.reduce((s,r)=>s+r.cantidad,0)
  const filas=lista.map(b=>btn('sku:'+b.sku,`<span>${b.nombre}<i>${linea(b)||b.grupo}</i></span><b>${clp(b.precio)}</b>`,b===a?'elegido':'')).join('')
  return `<section class="tienda hoja" role="dialog" aria-modal="true" aria-label="Rama y Clavo">
    <header><h2><svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="3"><path d="M8 5V39H42M10 37L36 11M29 5L42 18M21 27Q5 26 14 7Q27 12 21 27ZM22 28Q33 18 42 29Q35 42 22 28Z"/></svg> Rama y Clavo</h2>
    <input data-i="q" aria-label="Buscar en la tienda" type="search" value="${esc(d.q)}" placeholder="Buscar productos…">
    <div class="saldo"><small>Disponible · CLP</small><b>${clp(l.saldo)}</b></div>
    ${btn('comparar','Comparar · '+d.comparar.length)}${btn('cesta','Cesta · '+n,'principal')}${cerrar}</header>
    <nav>${grupos.map(g=>btn('grupo:'+g,g,g===d.grupo?'elegido':'')).join('')}${btn('pedidos','Entregas')}${btn('bodega','Bodega')}</nav>
    <div class="escaparate">
    <aside>${select('filtro','Mostrar',[['todos','Todos'],['rapido','Entrega inmediata'],['barato','Menos de $10.000']],d.filtro)}
    ${select('orden','Orden',[['nombre','Sugeridos'],['precio','Menor precio'],['az','Nombre']],d.orden)}
    <div class="lista">${filas||'Sin coincidencias'}</div></aside>
    ${a?`<div class="foto"><canvas aria-label="Fotografía de uso"></canvas><small>En el local</small></div>
    <div class="modelo">${visor}<small>Estudio 3D</small></div>
    <article><small>${a.grupo} · ${a.stock} disponibles</small><h2>${a.nombre}</h2>
    ${f?`<i>${f.latin}</i>`:''}
    ${variantes.length>1?select('sku','Formato',variantes.map(b=>[b.sku,linea(b)||b.medidas]),a.sku):''}
    ${a.colores?select('color','Acabado',a.colores.map(v=>[v,v]),d.color):''}
    <p>${a.uso}</p><dl>${ficha('Medidas',a.medidas)}
    ${f?ficha('Al cajón',tiempo(f.alCajon))+ficha('Venta joven',tiempo(f.venta))+ficha('Producción',tiempo(f.esperas.cosechar))+
      ficha('Luz diaria',f.luz.join('–')+' mol/m²')+ficha('Humedad',f.agua.join('–')+' %')+ficha('N · P · K', ['N','P','K'].map(k=>f.fases[3][k][1]).join(' · '))+
      ficha('Etapa','Semilla · '+f.gesto):''}
    ${ficha('En bodega',(l.inventario[a.sku]?.cantidad||0)+' '+(a.unidad||'u'))}${ficha('Costo',clp(a.precio))}</dl>
    ${a.tipo&&a.tipo!=='trenza'?select('prueba','Probar mi planta',[['','Vacío'],...vivas(s).map(p=>[p.id,especies[p.especie].nombre+' · '+p.id])],d.prueba):''}
    ${btn('comparativa',d.comparar.includes(a.sku)?'Quitar de comparación':'+ Comparar')}</article>`:
    '<article><h2>Prueba otra búsqueda</h2>'+btn('grupo:Todo','Ver el catálogo')+'</article>'}</div>
    <footer>${btn('inicioCompra','Kit inicial · $181.480','suave')}${a?`<div><small>Despacho</small>${tiempo(a.plazo)}</div>
      <div class="cantidad">${btn('menos','−','', 'aria-label="Quitar unidad"')}<b>${d.cantidad}</b>${btn('mas','+','','aria-label="Agregar unidad"')}</div>
      <div><small>Subtotal</small><b>${clp(precio)}</b></div>${btn('agregar','Agregar a la cesta')}${btn('directa','Comprar','principal')}`:''}</footer>
  </section>`
}
export function pago(l,d){
  const carro=d.directa??d.carro
  return modal('Rama y Clavo · CLP','Tu cesta',`<div class="filas">${carro.map((r,i)=>{
    const a=l.catalogo[r.sku]
    return `<div><span>${r.cantidad} × ${a.nombre} ${linea(a)} · ${esc(r.variante?.color)}<i>${tiempo(a.plazo)}</i></span>
      <b>${clp(r.cantidad*a.precio)}</b>${btn('quitar:'+i,'Quitar')}</div>`
  }).join('')||'Tu cesta está vacía.'}</div>
  <p>Saldo después de pagar · ${clp(l.saldo-total(l,carro))}</p>
  ${carro.length?btn('pagar','Confirmar pago · '+clp(total(l,carro)),'principal'):btn('volver','Seguir mirando')}`)
}
export function comparacion(l,d){
  return modal('Rama y Clavo','Comparar',d.comparar.length?`<div class="columnas">${d.comparar.map(k=>{
    const a=l.catalogo[k],f=especies[a.especie]
    return `<div><small>${a.grupo} · ${linea(a)}</small><h3>${a.nombre}</h3><b>${clp(a.precio)}</b><p>${a.medidas}</p>
      ${f?`<p>Venta en ${tiempo(f.venta)} · ${Math.round(a.precio/a.contenido)} CLP por semilla</p>`:''}
      <p>${a.uso}</p>${btn('elegir:'+k,'Ver producto')}</div>`}).join('')}</div>`:'Marca hasta tres productos en sus fichas.','ancha')
}
export function pedidos(s){
  const l=s.logistica
  return modal('Rama y Clavo','Entregas y retiros',`<div class="filas">${Object.values(l.pedidos).reverse().map(p=>{
    const listo=p.llega<=s.cultivo.seg
    return `<div><span><b>${p.id} · ${clp(p.total)}</b><i>${p.renglones.map(r=>r.cantidad+' × '+l.catalogo[r.sku].nombre).join(', ')}</i></span>
    ${p.estado==='en camino'?`${listo?btn('recibir:'+p.id,'Recibir','principal'):tiempo(p.llega-s.cultivo.seg)} ${btn('devolver:'+p.id,'Devolver')}`:p.estado}</div>`
  }).join('')||'Todavía no has pedido nada.'}</div>${l.reserva?`<p>Retiro de ${l.reserva.cliente} en la próxima apertura.</p>${btn('reprogramar','Reprogramar')}`:''}
  ${l.inventario.mesa&&!l.mesa?btn('armar','Instalar el mesón','principal'):''}`,'ancha')
}
