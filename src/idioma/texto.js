// El modelo, las claves de los pedidos y las partidas conservan el texto original.
// Esta capa sólo recibe cadenas en el momento de presentarlas.
import interfaz from './en/interfaz.json' with {type:'json'}
import juego from './en/juego.json' with {type:'json'}
import historia from './en/historia.json' with {type:'json'}
import botanica from './en/botanica.json' with {type:'json'}
import especies from './en/especies.json' with {type:'json'}
import formatos from './en/formatos.json' with {type:'json'}

const normal=s=>s.trim().replace(/\s+/gu,' ')
const catalogo=new Map(),minusculas=new Map(),plantillas=new Map()
for(const bloque of [botanica,juego,interfaz,historia,especies]){
 for(const [k,v] of Object.entries(bloque)){
  catalogo.set(k,v)
  minusculas.set(k.toLowerCase(),v)
 }
}
// Cada formato admite que el inglés cambie de orden los argumentos. No interpretar
// nombres, importes o cifras como HTML ni como secuencias de sustitución de JS.
const escapar=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const primera=s=>s.split(' ',1)[0]
for(const [original,ingles] of Object.entries(formatos)){
 const trozos=original.split(/\{\d+\}/)
 const grupo=trozos[0].includes(' ')?primera(original):''
 if(!plantillas.has(grupo))plantillas.set(grupo,[])
 // No confundir «de vez en cuando» con el «en 3 maceteros» del pedido.
 let patron=escapar(trozos[0])
 for(const sufijo of trozos.slice(1)){
  const cantidad=/^ (?:maceteros|macetas|ejemplares|plantas iguales)\b/.test(sufijo)
  patron+=(cantidad?'([0-9]+)':'(.+?)')+escapar(sufijo)
 }
 const re=new RegExp('^'+patron+'$','u')
 plantillas.get(grupo).push({re,ingles})
}

let actual='es'
export const idioma=()=>actual
const avisos=new Set()
export function alCambiar(fn){
 avisos.add(fn)
 return ()=>avisos.delete(fn)
}
export function cambiarIdioma(codigo){
 const destino=codigo==='en'?'en':'es'
 if(actual===destino)return
 actual=destino
 for(const avisar of avisos)avisar(destino)
}
const cache=new Map()
function exacta(s){
 const v=catalogo.get(s)
 if(v!==undefined)return v
 const clave=s.toLowerCase(),traduccion=minusculas.get(clave)
 if(!traduccion)return
 if(s===s.toUpperCase())return traduccion.toUpperCase()
 return s===clave?traduccion.charAt(0).toLowerCase()+traduccion.slice(1):traduccion
}

function resolver(s,nivel=0){
 const fija=exacta(s)
 if(fija!==undefined)return fija
 if(nivel>5||!/[a-záéíóúñ]{2}/i.test(s))return s
 const partida=/^Partida guardada · (.+) · Espacio ([1-4])$/.exec(s)
 if(partida)return 'Game saved · '+partida[1]+' · Slot '+partida[2]
 // Se conservan los separadores y los atajos que ya ha elegido el jugador.
 if(/[·\n|]/.test(s))return s.replace(/[^·\n|]+/g,p=>traducirParte(p,nivel+1))
 const fecha=/^(?:(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo) )?(\d{1,2}) de ([a-z]+)$/i.exec(s)
 if(fecha&&exacta(fecha[3]))return (fecha[1]?exacta(fecha[1])+', ':'')+exacta(fecha[3])+' '+fecha[2]
 const atajo=/^((?:[A-Z]|[Ff]\d+|Esc|Enter|Tab|Shift|WASD|[↑↓←→‹›•+−])\s+)(.+)$/u.exec(s)
 if(atajo&&exacta(atajo[2]))return atajo[1]+exacta(atajo[2])
 for(const k of [primera(s),'']){
  for(const {re,ingles} of plantillas.get(k)||[]){
   const m=re.exec(s)
   if(m)return ingles.replace(/\{(\d+)\}/g,(_,i)=>resolver(m[+i+1],nivel+1))
  }
 }
 if(atajo)return atajo[1]+resolver(atajo[2],nivel+1)
 if(s.includes(' y ')){
  const partes=s.split(/, | y /)
  if(partes.every(p=>exacta(p)!==undefined))return partes.slice(0,-1).map(exacta).join(', ')+' and '+exacta(partes.at(-1))
 }
 // Algunas ayudas y correos se construyen uniendo frases independientes.
 if(/[.!?…] /.test(s)){
  // Cata y los clientes juntan varias oraciones, algunas con precio y especie.
  for(const signo of s.matchAll(/[.!?…] /g)){
   const corte=signo.index+1,principio=exacta(s.slice(0,corte))
   if(principio)return principio+' '+resolver(s.slice(corte+1),nivel+1)
  }
  return s.split(/(?<=[.!?…]) /).map(p=>resolver(p,nivel+1)).join(' ')
 }
 if(s.endsWith('.')&&s.includes('%'))return resolver(s.slice(0,-1),nivel+1)+'.'
 if(s.endsWith(' →'))return resolver(s.slice(0,-2),nivel+1)+' →'
 if(/ (?:→|\/|–|—) /.test(s))return s.replace(/(?:^|(?<= [→/–—] )).+?(?= [→/–—] |$)/gu,p=>resolver(p,nivel+1))
 const cifra=/^(.*?)(\s*[:(]?\s*\$?[\d.,]+(?:\s*(?:%|mm|cm|m²|ml|mL|L|kg|g|XP|h|min|s|x|×|\/|de)\s*[\d.,]*)*[.)!]?)$/u.exec(s)
 if(cifra&&cifra[1])return resolver(cifra[1],nivel+1)+cifra[2].replace(/ de /g,' of ')
 const contador=/^(\d[\d.,]*\s+)(.+)$/.exec(s)
 if(contador)return contador[1]+resolver(contador[2],nivel+1)
 const signos=/^([¡¿«“(]*)(.+?)([.!?:…»”)]+)$/.exec(s)
 if(signos&&exacta(signos[2]))return signos[1].replace(/[¡¿]/g,'')+exacta(signos[2])+signos[3]
 // En listas compuestas, conservar intacto el texto que no procede del catálogo.
 for(let i=s.indexOf(' ');i>0;i=s.indexOf(' ',i+1)){
  const a=exacta(s.slice(0,i)),b=exacta(s.slice(i+1))
  if(a&&b)return a+' '+b
 }
 return s
}

function traducirParte(s,nivel){
 const clave=normal(s)
 if(!clave)return s
 const t=resolver(clave,nivel)
 return t===clave?s:s.replace(/\S[\s\S]*\S|\S/u,()=>t)
}
export function ingles(s){
 if(typeof s!=='string'||!s||s.length>2400)return s
 const previo=cache.get(s)
 if(previo!==undefined)return previo
 const resultado=traducirParte(s,0)
 // No acumular un mensaje por cada mililitro de agua o minuto de juego.
 if(cache.size>=3500)cache.clear()
 cache.set(s,resultado)
 return resultado
}
export const traducir=s=>actual==='en'?ingles(s):s
