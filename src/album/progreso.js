import {ramas} from './ramas.js'
import {porClave,sobresCata,comercial} from '../vivero/catalogo.js'
import {incluyeEspecie} from '../demo/catalogo.js'

// Una única lista ordenada para el álbum, el proveedor, Plantipedia y el barrio.
// Los números impresos no dependen del idioma, del filtro ni de la edición.
export const niveles=[]
export const fichas=new Map()
const porVenta=new Map()
let fila=sobresCata.map(f=>({clave:f.clave}))
while(fila.length){
 const siguiente=[]
 niveles.push(fila)
 for(const n of fila){
  if(fichas.has(n.clave))throw Error('Rama repetida · '+n.clave)
  n.nivel=niveles.length
  n.numero=fichas.size+1
  n.hijas=ramas[n.clave]?.split(' ')||[]
  fichas.set(n.clave,n)
  porVenta.set(comercial(porClave.get(n.clave)).id,n.clave)
  for(const clave of n.hijas)siguiente.push({clave,anterior:n.clave})
 }
 fila=siguiente
}
export const nivelFinal=niveles.length+1
export const claveBonsai=i=>'B'+String(i+1).padStart(3,'0')
export const abreBonsais=pegatinas=>niveles.at(-1).some(n=>pegatinas?.[n.clave])
export function desbloqueada(clave,pegatinas){
 const n=fichas.get(clave)
 return !!(n&&(n.nivel===1||pegatinas?.[n.anterior]||pegatinas?.[clave]))
}
export const disponible=(clave,pegatinas)=>incluyeEspecie(clave)&&desbloqueada(clave,pegatinas)
export const enBarrio=(id,pegatinas)=>disponible(porVenta.get(id),pegatinas)
export const requisito=clave=>porClave.get(fichas.get(clave)?.anterior)?.nombre
export const ciclosBonsai=3

// Al actualizar una campaña, el día de madurez del herbario es la única
// evidencia histórica. Un sobre, una venta o una foto no son una pegatina.
export function iniciarAlbum(e){
 if(e.pegatinas)return
 e.pegatinas={}
 for(const [clave,r] of Object.entries(e.herbario||{})){
  if(fichas.has(clave)&&r.madura)e.pegatinas[clave]=r.madura
 }
}
export function anotarMadurez(e,p){
 if(p.edad>=7&&!p.muerta&&!p.recibidaMadura&&fichas.has(p.clave))
  e.pegatinas[p.clave]??=e.campana.dia
}
export function registrarVivero(e,s){
 for(const p of Object.values(s.plantas)){
  anotarMadurez(e,p)
  if(p.acompanante)anotarMadurez(e,p.acompanante)
 }
 if(!s.bonsai?.arboles.length||!abreBonsais(e.pegatinas))return
 for(const f of s.bonsai.arboles){
  if(f.ciclosSanos>=ciclosBonsai)e.pegatinas[claveBonsai(f.S.sp)]??=e.campana.dia
 }
}
