import nuevas from './lote20.json' with {type:'json'}
import enlaces from './raices.json' with {type:'json'}
const base=[
 ['F013','Zanahoria','Daucus carota subsp. sativus','Cónica naranja','Morada',3.1,1.45,.95,180,41,0xed7120,0x742744,'Mericarpo curvo con costillas y pequeñas cerdas. El material comercial suele llegar desbarbado.','Roseta de hojas dos o tres veces divididas. La reserva se estrecha de manera continua y presenta marcas transversales.','Umbelas compuestas blancas. Al secarse, los radios se pliegan hacia el centro.','Suelo profundo sin piedras. Mantener húmeda la capa superficial durante la emergencia.','Pulgones · manchas foliares','zanahoria'],
 ['F014','Rabanito','Raphanus sativus','Rojo redondo','Daikon blanco',3.2,2.65,2.3,36,38,0xcb1936,0xf1e7cc,'Semilla ovoide de testa parda, ligeramente angulosa. Los cotiledones se abren como dos corazones.','Hojas ásperas, lobuladas, con el lóbulo terminal mayor. Engrosan el hipocótilo y la parte alta de la raíz.','Racimo de flores de cuatro pétalos con venas violetas. El fruto alargado acaba en pico.','Bancal fresco y soleado. Evitar cambios bruscos de humedad durante el engorde.','Pulguillas · larvas de mosca de la raíz','rabanito'],
 ['F015','Chirivía','Pastinaca sativa','Hombro ancho','Larga marfil',5.8,4.6,.87,230,68,0xf0d7a2,0xedd49b,'Mericarpo casi circular y muy plano. Dos alas laterales rodean el cuerpo central con nervios largos.','Hoja pinnada de folíolos anchos dentados. La raíz marfil tiene hombros robustos y se afina hacia la punta.','Umbelas amarillas levantadas sobre tallos altos. Produce frutos planos que se separan en dos mitades.','Suelo profundo y suelto. La emergencia suele ser lenta. Mantener el surco húmedo.','Minadores · cancro de la raíz','chirivia'],
 ['F016','Salsifí','Tragopogon porrifolius','Blanco largo','Blanco fino',15,1.7,1.6,260,29,0xc6a171,0xd6b884,'Cipsela fusiforme con costillas rugosas y un pico estrecho. Se presenta sin el penacho de dispersión.','Hojas lineales de color verde azulado en abanico. Raíz larga de piel beige y numerosas raicillas finas.','Capítulos púrpura rodeados por brácteas largas. Las cipselas maduras llevan un penacho plumoso.','Tierra profunda, uniforme y sin terrones. Aflojar alrededor de la raíz antes de extraerla.','Pulgones · roya','salsifi'],
 ['F003','Betarraga','Beta vulgaris · Garden Beet Group','Detroit','Dorada',4.8,4.1,3.7,78,77,0x882544,0xe59834,'Glomérulo corchoso e irregular. Puede contener más de una semilla. La escena sigue una plántula después del aclareo.','Pecíolos largos y nervaduras pigmentadas. El hipocótilo y la parte superior de la raíz forman una reserva globosa.','Pequeños grupos verdosos nacen junto a brácteas del tallo. Al madurar forman glomérulos secos.','Sol y suelo suelto con humedad pareja. Aclarar las plántulas que comparten un glomérulo.','Minadores · cercosporiosis','betarraga'],
 ['F005','Nabo','Brassica rapa · Rapifera Group','Cuello morado','Blanco plano',1.85,1.65,1.57,66,88,0xf2ead6,0xebe5c2,'Semilla esférica pequeña con superficie reticulada oscura. Cotiledones anchos con una muesca apical.','Roseta abierta, hojas liradas de borde irregular. Parte del órgano de reserva crece sobre el suelo y puede pigmentarse.','Flores amarillas de cuatro pétalos. Las silicuas estrechas se abren al secarse y liberan semillas redondeadas.','Exterior fresco, sol y riego uniforme. Cosechar antes de que la reserva pierda textura.','Pulguillas · orugas de brassicas','nabo']
]
export const cultivos=base.map(([clave,nombre,latin,normal,variante,h,w,d,L,D,color,otro,semilla,adulta,flor,suelo,riesgo,id],i)=>({clave,nombre,latin,normal,variante,h,w,d,L,D,color,otro,semilla,adulta,flor,suelo,riesgo,id,i,fuentes:enlaces[i]}))
export function perfil(e,variante){
 if(e.familia!==undefined)return {l:e.l,r:e.l*.235,c:variante?e.otro:e.color,alto:0}
 if(e.j!==undefined)return {l:e.j>=12?.192:e.j>=9?.118:.151,r:.032,c:variante?e.otro:e.color,alto:0}
 const i=e.i,l=e.L*.001*(variante?[1.07,7,1.18,1.09,1,.77][i]:1),r=e.D*.0005*(variante?[1.11,1.64,.75,.71,.96,1.14][i]:1)
 return {l,r,c:variante?e.otro:e.color,alto:[.09,.39,.07,.026,.36,.44][i]*l*(i===1&&variante?.39:1)}
}
for(const e of cultivos)e.grupo='Raíces'
cultivos.push(...nuevas)

import {bancoCompleto} from './catalogo100.js'
cultivos.push(...bancoCompleto)
