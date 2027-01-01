// Orden del catálogo. Los cuatro primeros controles son milésimas del ancho
// de la lámina. En órganos cerrados el último controla el radio de la sección.
function forma(arco,copa,giro,rizo,volumen=0){
 return {arco:arco/1000,copa:copa/1000,giro:giro/1000,rizo:rizo/1000,volumen:volumen/1000}
}
export const formas={
 F001:forma(3,4,5,7), // Lechuga de hoja
 O001:forma(24,13,28,15), // Tagete francés
 F019:forma(34,21,25,31), // Papa TPS
 F030:forma(36,19,31,34), // Tomate cherry compacto
 X001:forma(12,12,6,3), // Echeveria elegans
 O021:forma(19,14,22,6), // Lavanda inglesa
 O002:forma(38,32,30,33), // Girasol
 F013:forma(23,16,31,15), // Zanahoria
 F014:forma(27,26,24,36), // Rabanito
 F015:forma(27,23,28,29), // Chirivía
 F016:forma(32,32,48,10), // Salsifí
 F003:forma(36,37,33,47), // Betarraga
 F005:forma(33,27,24,43), // Nabo
 F002:forma(38,31,21,27), // Espinaca
 F004:forma(26,42,14,25), // Repollo
 F006:forma(33,17,35,24), // Rúcula
 F011:forma(26,37,22,26), // Radicchio
 F012:forma(29,28,27,51), // Escarola
 F007:forma(27,18,24,31), // Cilantro
 F008:forma(29,20,30,39), // Perejil
}
