import {rect,overlap,validGround,touches} from '../physics.js'
import {vereda,huella as puesto} from '../feria/espacio.js'

export const huella=({x,z,a})=>rect(x,z,1,.56,a)
export const exteriores=s=>(s.jardineras||[]).filter(f=>f.pos?.x<0).map(f=>huella(f.pos))
export function valido(s,f,pos,otros=[]){
 if(!pos||![pos.x,pos.z,pos.a].every(Number.isFinite))return false
 const b=huella(pos)
 if(s.jardineras?.some(t=>t!==f&&t.pos&&overlap(b,huella(t.pos),.04)))return false
 if(b.x>=0)return validGround(b,otros)
 if(!vereda(b)||otros.some(a=>overlap(b,a,.05)))return false
 for(const t of Object.values(s.feria?.puestos||{})){
  if(t.paso<0)continue
  const u=puesto(t),d=u.d/2+.43
  if(overlap(b,u,.07)||touches(b,u.x+u.sin*d,u.z+u.cos*d,.32))return false
 }
 return true
}
