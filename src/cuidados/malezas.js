// La identidad se deriva del ejemplar también en campañas anteriores,
// donde sólo se guardaba si el suelo contenía una maleza.
export const malezas=[
 ['diente','Diente de león','Taraxacum officinale','Roseta de hojas recortadas, con dientes que apuntan hacia la base y un capítulo amarillo.'],
 ['verdolaga','Verdolaga','Portulaca oleracea','Tallos rojizos que se extienden por la tierra. Las hojas son carnosas y redondeadas en la punta.'],
 ['vinagrillo','Vinagrillo','Oxalis corniculata','Tres folíolos en forma de corazón, pecíolos delgados y flores amarillas de cinco pétalos.'],
 ['pasto','Pasto de invierno','Poa annua','Mata de hojas estrechas y plegadas. Las espiguillas se abren en una panoja clara.'],
 ['llanten','Llantén mayor','Plantago major','Hojas anchas en roseta, con nervaduras arqueadas y espigas delgadas que sobresalen.'],
 ['pamplina','Pamplina','Stellaria media','Tallos bajos y ramificados con pares de hojas puntiagudas y pequeñas flores blancas estrelladas.'],
 ['ortiga','Ortiga menor','Urtica urens','Pares de hojas opuestas de borde aserrado. Los pequeños racimos verdes nacen junto al tallo.'],
 ['malva','Malva de flor pequeña','Malva parviflora','Hojas de contorno redondeado, con lóbulos poco profundos, pliegues en abanico y pecíolos largos.']
].map(([id,nombre,latin,senas])=>({id,nombre,latin,senas}))

export function malezaDe(p){
 // Mezclar los bits altos y bajos para que no dependa del intervalo de aparición.
 const n=Math.imul(p.semillaVisual??1,0x9e3779b1)>>>0
 return malezas[Math.floor(n*malezas.length/4294967296)]
}
