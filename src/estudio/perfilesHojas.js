// Orden del catálogo del vivero. Porcentajes relativos al visor entregado.
// Mapas 0 albahaca, 1 ají cristal, 2 espinaca, 3 radicchio.
// Patrón 0 sin red visible, 1 pinnada, 2 paralela, 3 radial.
function perfil(mapa,surco,grano,aspereza,brillo,palidez,grosor,paso,curva,onda,borde,pigmento,enves,madurez,patron=1){
 return {mapa,surco,grano,aspereza,brillo,palidez,grosor,paso,curva,onda,borde,pigmento,enves,madurez,patron}
}
export const perfiles={
 F001:perfil(2,124,118,52,86,65,18,94,72,94,64,58,85,70,1), // Lechuga de hoja
 O001:perfil(1,64,50,51,81,35,22,82,29,30,68,43,71,48,1), // Tagete francés
 F019:perfil(0,111,104,71,62,43,26,72,57,53,47,50,86,59,1), // Papa TPS
 F030:perfil(0,123,118,78,51,46,29,69,63,62,81,61,91,58,1), // Tomate cherry compacto
 X001:perfil(1,0,49,73,62,0,93,24,24,6,4,44,23,54,0), // Echeveria elegans
 O021:perfil(1,42,82,83,42,27,41,54,25,16,9,33,78,52,2), // Lavanda inglesa
 O002:perfil(2,137,133,81,54,53,33,67,54,45,73,54,82,69,1), // Girasol
 F013:perfil(1,48,54,61,66,24,18,87,24,29,32,39,57,52,1), // Zanahoria
 F014:perfil(2,129,135,79,45,52,25,79,58,71,86,65,82,67,1), // Rabanito
 F015:perfil(0,105,91,57,73,43,26,71,44,50,79,56,72,59,1), // Chirivía
}
