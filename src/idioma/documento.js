import {alCambiar,idioma,traducir} from './texto.js'

// Hay interfaces que se generan con HTML y otras que sólo actualizan un nodo
// de texto. Se conserva el original por nodo para poder volver a español en pausa.
const atributos=['title','placeholder','aria-label','aria-valuetext','alt']
const excluir='#latin,#latinR,script,style,code,textarea,kbd,[translate="no"],[contenteditable="true"]'
export function localizarDocumento(doc){
 const fuentes=new WeakMap()
 function mostrar(n,attr){
  const antes=attr?n.getAttribute(attr):n.data
  if(!antes?.trim())return
  let datos=fuentes.get(n)
  const previo=datos?.[attr]
  const original=antes===previo?.visible?previo.original:antes
  const visible=traducir(original)
  if(antes===visible)return
  if(!datos){datos=Object.create(null);fuentes.set(n,datos)}
  datos[attr]={original,visible}
  if(attr)n.setAttribute(attr,visible)
  else n.data=visible
 }
 function recorrer(n){
  if(n.nodeType===3){mostrar(n,'');return}
  if(n.nodeType!==1||n.matches(excluir))return
  // El catálogo usa el valor de la opción como clave, incluso sin atributo value.
  if(n.tagName==='OPTION'&&!n.hasAttribute('value'))n.value=n.textContent
  for(const a of atributos)if(n.hasAttribute(a))mostrar(n,a)
  if(n.tagName==='svg'&&!n.querySelector('text,title'))return
  for(let h=n.firstChild;h;h=h.nextSibling)recorrer(h)
 }
 const cambios=new MutationObserver(lote=>{
  for(const m of lote){
   const el=m.target.nodeType===1?m.target:m.target.parentElement
   if(!el?.isConnected||el.closest(excluir))continue
   if(m.type==='attributes')mostrar(el,m.attributeName)
   else if(m.type==='characterData')mostrar(m.target,'')
   else for(const n of m.addedNodes)if(n.isConnected)recorrer(n)
  }
 })
 function aplicar(){
  cambios.disconnect()
  doc.documentElement.lang=idioma()==='es'?'es-CL':idioma()
  recorrer(doc.body)
  if(idioma()!=='es')cambios.observe(doc.body,{subtree:true,childList:true,characterData:true,attributeFilter:atributos})
 }
 if(idioma()!=='es')aplicar()
 const quitar=alCambiar(aplicar)
 return ()=>{quitar();cambios.disconnect()}
}
