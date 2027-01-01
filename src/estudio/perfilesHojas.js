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
 F016:perfil(1,44,59,65,68,31,37,67,23,19,8,34,69,45,2), // Salsifí
 F003:perfil(3,138,107,48,87,62,28,74,54,70,48,78,88,68,1), // Betarraga
 F005:perfil(2,113,121,76,52,58,24,77,56,68,77,56,88,57,1), // Nabo
 F002:perfil(2,127,126,58,72,44,21,100,38,41,14,46,100,48,1), // Espinaca
 F004:perfil(3,142,113,54,84,83,46,65,78,48,26,43,87,70,1), // Repollo
 F006:perfil(1,92,69,49,89,54,18,91,48,47,83,42,76,52,1), // Rúcula
 F011:perfil(3,106,81,46,84,98,29,100,66,42,19,69,100,82,1), // Radicchio
 F012:perfil(2,126,105,57,68,79,24,82,67,97,94,74,78,76,1), // Escarola
 F007:perfil(0,68,78,52,84,35,13,92,35,55,54,50,72,55,1), // Cilantro
 F008:perfil(0,85,94,50,86,48,21,84,67,82,88,49,66,44,1), // Perejil
 F009:perfil(0,103,74,47,94,53,27,81,45,43,82,39,74,53,1), // Apio
 F038:perfil(0,110,98,38,93,38,18,100,34,42,18,45,100,57,1), // Albahaca
 F010:perfil(1,36,43,48,95,18,46,46,14,9,0,32,11,52,2), // Cebollín
 F017:perfil(1,34,54,55,88,21,52,40,13,7,0,36,9,67,2), // Cebolla
 F018:perfil(1,58,57,63,77,26,57,43,49,12,5,48,49,60,2), // Puerro
 F031:perfil(1,86,51,29,109,33,24,100,28,24,13,34,100,47,1), // Ají cristal
 F032:perfil(1,91,58,36,102,35,23,93,29,32,18,38,78,56,1), // Ají amarillo
 F033:perfil(0,110,137,84,43,46,32,66,41,43,23,56,92,58,1), // Rocoto
 F034:perfil(2,132,124,81,52,51,38,63,61,68,59,63,90,71,1), // Berenjena
 F049:perfil(0,111,97,63,65,45,28,79,51,46,23,56,78,60,1), // Poroto
 F050:perfil(1,81,69,59,74,38,27,78,38,31,14,36,70,61,1), // Arveja
 F051:perfil(0,94,76,64,71,44,35,70,46,36,18,40,65,59,1), // Haba
 F054:perfil(2,112,128,79,48,46,32,72,53,44,19,51,89,64,1), // Soya
 O003:perfil(0,87,109,72,55,42,32,68,46,61,33,46,78,54,1), // Caléndula
 O004:perfil(2,109,127,77,48,51,35,66,42,36,14,41,81,57,1), // Zinnia
 O005:perfil(1,0,44,60,64,0,18,88,12,9,0,29,30,55,0), // Cosmos
 O006:perfil(0,84,121,75,55,43,31,71,55,47,16,52,86,60,1), // Petunia
 O007:perfil(0,99,80,48,86,47,23,86,52,62,68,57,79,48,1), // Pensamiento
 O008:perfil(1,76,61,46,89,32,26,72,36,29,9,44,64,55,1), // Boca de dragón
 O009:perfil(2,113,58,41,99,64,23,89,48,37,24,59,84,69,3), // Capuchina
}
