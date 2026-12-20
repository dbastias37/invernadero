import {house} from '../level.js'

const {modulosIniciales:inicio,ampliacionesMaximas:obras,largoModuloX:paso,fondoZ:z}=house
export const maximo=inicio+obras
export const acabados=[
 {nombre:'Recuperado',t:.62},
 {nombre:'Restaurado',sku:'techo.restaurado',t:.76,precio:149000},
 {nombre:'Alta transmisión',sku:'techo.alta',t:.86,precio:329000}
]
export const sombra={sku:'mejora.sombra',precio:79990,maxima:.4}
export const pesos=v=>'$'+v.toLocaleString('es-CL')
export const medida=v=>v.toFixed(2).replace('.',',')
export function recuperar(d={}){
 const modulos=Number.isInteger(d?.modulos)&&d.modulos>=inicio&&d.modulos<=maximo?d.modulos:inicio
 const vidrios={},sombras={}
 for(let i=0;i<modulos;i++){
  const t=d?.vidrios?.[i],s=d?.sombras?.[i]
  vidrios[i]=acabados.some(a=>a.t===t)?t:.62
  if(Number.isFinite(s))sombras[i]=Math.min(sombra.maxima,Math.max(0,s))
 }
 return {modulos,vidrios,sombras}
}
export function cotizar({modulos},h={}){
 const obra=modulos-inicio,fin=modulos===maximo
 const largo=paso*(fin?modulos:modulos+1)
 const requisitos=[
  [[h.grupos>=2,'Vende comestibles y ornamentales'],[h.cajon,'Arma un cajón']],
  [[h.cosecha,'Registra una cosecha'],[h.floracion,'Registra una floración']],
  [[h.encargoMultiple,'Entrega un encargo múltiple'],[h.aislamiento,'Practica el aislamiento']],
  [[h.subgrupos>=6,'Vende en los seis subgrupos'],[h.riego,'Prepara el plan de riego']]
 ]
 return {fin,largo,area:largo*z,total:(largo+house.x)*z,extra:fin?0:paso*z,
  numero:obra+1,precio:house.preciosAmpliacionCLP[obra],sku:'ampliacion.'+(obra+1),
  faltas:(requisitos[obra]||[]).filter(([ok])=>!ok).map(([,falta])=>falta)}
}
