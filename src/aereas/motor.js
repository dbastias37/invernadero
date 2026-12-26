import {cargar,consejoPoda} from '../poda/formacion.js'
import {macetas,decodificar,centros,hueco,lugar,compatible} from './catalogo.js'
import {estructura,cortar,ramifica} from './ramas.js'

export function validar(s,k,clave){
 if(!k?.startsWith('aerea-'))return
 const h=hueco(s,k)
 if(!h?.f.pos||h.i==null||h.i<0)return 'Instala el colgante e inserta una maceta.'
 if(clave&&!compatible(h.i,clave))return macetas[h.i].pared?'Este soporte admite suculentas y colgantes.':'Elige una planta de caída larga, como potus o cola de burro.'
}
export function altura(f,j){
 const p=macetas[decodificar(f.sku).i]
 return f.pos.y+centros(p)[j][1]+p.h-.013
}
export function posicionValida(s,f,pos,limite=20.4){
 if(!pos||![pos.x,pos.y,pos.z].every(Number.isFinite))return false
 const {x,y,z}=pos,p=macetas[decodificar(f.sku).i],m=p.n===3?.47:.2
 if(x<m||x>limite-m||Math.abs(x-8.4)<m||z<.12||z>9.48)return false
 if(p.pared){
  if(![.18,9.42].includes(z)||y<.7||y>2.15)return false
 }else if(z<m||z>9.6-m||y<1.15||y>1.96)return false
 return !s.aereas.some(t=>t!==f&&t.pos&&Math.hypot(t.pos.x-x,t.pos.z-z)<m+(t.vasos.length===3?.47:.2))
}
export function accionAerea(s,o,reservas=[],limite){
 const {tipo,lugar:k}=o,h=hueco(s,k),p=s.plantas[k]
 const f=h?.f||s.aereas?.find(a=>a.id===o.soporte)
 if(!f)return
 const q=decodificar(f.sku),modelo=macetas[q.i]
 if(tipo==='colgar'){
  if(!posicionValida(s,f,o.pos,limite)||reservas.some(a=>a.lugar.startsWith('aerea-'+f.id+'-')))return
  f.pos={x:o.pos.x,y:o.pos.y,z:o.pos.z}
  return 'Instalado · Usa el saco y alisa la tierra antes de plantar.'
 }
 if(!h||!f.pos||reservas.some(a=>a.lugar===k))return
 if(tipo==='insertar'){
  if(h.i!==null||!s.recambios?.[o.i]||macetas[o.i]?.j!==modelo.j)return
  f.vasos[h.j]=o.i;s.recambios[o.i]--
  return 'Maceta encajada · Añade sustrato.'
 }
 if(tipo==='podar'&&ramifica(p)&&p.id===o.id&&!p.muerta){
  const ramas=estructura(p,modelo.r,altura(f,h.j),modelo.pared)
  if(!cortar(p,ramas,o.rama,o.nudo))return
  s.restosOrganicos=(s.restosOrganicos||0)+1
  cargar(p,14)
  return consejoPoda(p)||'Corte listo · Restos para compost.'
 }
}
export function retirarVenta(s,p){
 const h=hueco(s,p.lugar)
 if(!h)return
 h.f.vasos[h.j]=-1
 if(h.f.vasos.every(i=>i===-1))s.aereas.splice(s.aereas.indexOf(h.f),1)
}
