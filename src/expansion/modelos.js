// La ficha y la entrega usan exactamente el mismo equipo.
import {T} from '../art.js'
import {kits} from '../riego/motor.js'
import {maquina} from '../riego/modelos.js'
import {montar,repuesto} from '../cuidados/puesto.js'
import {muestra} from '../fotones/equipo.js'
export function modeloEquipo(id){
 const escena=new T.Group()
 if(id==='salud.carro')montar(escena)
 else if(kits.some(k=>k.sku===id))maquina(escena,kits.find(k=>k.sku===id).nivel)
 else if(id?.startsWith('salud.recarga.'))return repuesto(id.split('.')[2])
 else if(/^foco\.(regleta|panel|hps|pinza|fotometro)$/.test(id))return muestra(id.split('.')[1])
 else return null
 return escena
}
