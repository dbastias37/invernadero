// Selección comercial del barrio. El banco de estudio conserva todas sus fichas.
// Los precios, la demanda y la dificultad son parámetros de juego en Segunda Hoja.
import {fichas} from '../estudio/fichas.js'
import {cultivos} from '../estudio/cultivos.js'

export const rasgos = {
  sol:        {nombre:'Pleno sol', frase:'que aguante sol directo'},
  suave:      {nombre:'Sol suave', frase:'que esté bien con el sol de la mañana'},
  indirecta:  {nombre:'Luz indirecta', frase:'que crezca con luz filtrada'},
  poco:       {nombre:'Poco riego', frase:'que pueda regar de vez en cuando'},
  regular:    {nombre:'Riego regular', frase:'que necesite riego regular'},
  frecuente:  {nombre:'Riego frecuente', frase:'que prefiera la tierra siempre un poco húmeda'},
  facil:      {nombre:'Para empezar', frase:'que sea fácil de cuidar'},
  huerta:     {nombre:'Huerta', frase:'que sirva para mi huerta'},
  hojas:      {nombre:'Hojas de ensalada', frase:'que dé hojas para la ensalada'},
  tierra:     {nombre:'Cosecha bajo tierra', frase:'que me dé una cosecha bajo tierra'},
  hierba:     {nombre:'Condimento', frase:'que me sirva para aliñar la comida'},
  vaina:      {nombre:'Vainas', frase:'que dé vainas para mi huerta'},
  picante:    {nombre:'Ajíes', frase:'que dé ajíes'},
  fruta:      {nombre:'Frutal', frase:'que me dé fruta'},
  baya:       {nombre:'Fruta pequeña', frase:'que dé fruta chica para hacer mermelada'},
  citrico:    {nombre:'Cítrico', frase:'que sea un cítrico'},
  flores:     {nombre:'Con flores', frase:'que dé flores vistosas'},
  ramo:       {nombre:'Para ramos', frase:'que me dé flores para el florero'},
  aroma:      {nombre:'Aromática', frase:'que tenga buen aroma'},
  compacta:   {nombre:'Compacta', frase:'que no ocupe mucho espacio'},
  trepadora:  {nombre:'Trepadora', frase:'que pueda guiar por una reja'},
  colgante:   {nombre:'Colgante', frase:'que se luzca en un macetero colgante'},
  arbol:      {nombre:'Árbol', frase:'que crezca como árbol'},
  secos:      {nombre:'Frutos secos', frase:'que dé frutos secos'},
  arbusto:    {nombre:'Arbusto', frase:'que crezca como arbusto'},
  interior:   {nombre:'Interior', frase:'que pueda tener dentro de la casa'},
  grande:     {nombre:'Hojas grandes', frase:'que tenga hojas grandes'},
  dibujo:     {nombre:'Hojas con dibujo', frase:'que tenga hojas con dibujos'},
  suculenta:  {nombre:'Suculenta', frase:'que sea una suculenta'},
  roseta:     {nombre:'Roseta', frase:'que tenga las hojas ordenadas como una rosa'},
  cactus:     {nombre:'Cactus', frase:'que sea un cactus'},
  chilena:    {nombre:'Nativa de Chile', frase:'que sea nativa de Chile'}
}

// Precio de referencia -> costo unitario, dificultad y peso base de las visitas.
// Para los seis sobres se conservan las cifras de los capítulos 07 y 16.
const bandas = {
   2190:[1557,1,80],  2990:[1450,1,74],  3490:[1557,1,70],  3990:[1610,1,65],
   4990:[1897,2,60],  5990:[1680,2,50],  6990:[1940,2,40],  7990:[1794,2,35],
   8990:[3200,3,32],  9990:[3600,3,29], 11990:[4600,3,26], 13990:[5100,3,23],
  15490:[6400,4,20], 17990:[7400,4,17], 21990:[9600,4,14],
  28990:[13500,5,10],32990:[15800,5,8],37990:[18300,5,7],44990:[22300,5,6],54990:[27500,5,5]
}
const coleccion = new Map([...fichas,...cultivos].map(e=>[e.clave || e.id, e]))
const comunes = {
  Huerta:['huerta'], Aromáticas:['huerta','hierba','aroma'], Frutales:['fruta'],
  Flores:['flores'], Jardín:[], Interior:['interior'], Suculentas:['suculenta'], Cactus:['cactus','suculenta']
}
export const catalogo = []

function lote(nivel, precio, grupo, ids, luz, riego, extras, consejo) {
  const [costo,dificultad,demanda] = bandas[precio]
  for (const id of ids) {
    const ficha = coleccion.get(id)
    const etiquetas = [...comunes[grupo], ...extras]
    if (dificultad === 1) etiquetas.push('facil')
    if (ficha.origen?.endsWith('de Chile')) etiquetas.push('chilena')
    catalogo.push({
      id, nombre:ficha.nombre, grupo, inicio:ficha.inicio || 'Semilla',
      nivel, dificultad, costo, precio, demanda, luz, riego, consejo,
      rasgos:[...etiquetas,luz,riego]
    })
  }
}

// 1. Los sobres que envió Cata. Dos especies con flor, dos de poco riego,
// tres de huerta y varias compactas permiten comparar desde la primera visita.
lote(1,2190,'Huerta',['lactuca_sativa_hoja'],'suave','frecuente',['hojas','compacta','roseta'],
  'Evita el sol fuerte de la tarde. Revisa la humedad si las hojas pierden firmeza.')
lote(1,3490,'Flores',['tagetes_patula'],'sol','regular',['compacta'],
  'Busca un lugar soleado y retira las cabezuelas marchitas.')
lote(1,4990,'Huerta',['solanum_tuberosum_tps'],'sol','regular',['tierra'],
  'Deja espacio para aporcar. Cubre con tierra los tubérculos que asomen.')
lote(1,5990,'Huerta',['solanum_lycopersicum_cherry'],'sol','regular',['compacta'],
  'Dale sol y mantén el riego parejo cuando aparezca el primer racimo.')
lote(1,6990,'Suculentas',['echeveria_elegans'],'suave','poco',['compacta','roseta'],
  'Dale mucha claridad. Una vez arraigada, deja secar la mezcla entre riegos.')
lote(1,7990,'Flores',['lavandula_angustifolia'],'sol','poco',['aroma','arbusto'],
  'Busca pleno sol y un sustrato que drene rápido. Vacía el plato después de regar.')

// 2. Ventanas, maceteros chicos y las primeras compras para el balcón.
lote(2,5990,'Flores',['helianthus_annuus'],'sol','regular',['ramo'],
  'Dale buena profundidad y sol. Afirma la vara si el capítulo se inclina.')
lote(2,2990,'Huerta',['F014'],'sol','regular',['tierra','compacta'],
  'Mantén el riego parejo mientras engorda la raíz.')
lote(2,3990,'Huerta',['F002','F006'],'suave','frecuente',['hojas','compacta'],
  'Elige el rincón fresco del huerto. Con calor se adelanta la floración.')
lote(2,6990,'Aromáticas',['F007','F008'],'suave','frecuente',['compacta'],
  'Mantén la siembra húmeda y evita que se forme una costra en la superficie.')
lote(2,5990,'Aromáticas',['F038'],'sol','regular',['compacta'],
  'Resguarda las hojas del frío. Deja que circule el aire entre las macetas.')
lote(2,3990,'Aromáticas',['F010'],'sol','regular',['compacta'],
  'Dale tierra fresca y deja espacio para los nuevos brotes de la base.')
lote(2,6990,'Aromáticas',['F055','F056'],'sol','poco',['compacta'],
  'Busca un lugar soleado y ventilado. Espera a que se seque la superficie.')
lote(2,3990,'Aromáticas',['F059'],'suave','frecuente',[],
  'Dale una maceta propia para los estolones y conserva la tierra fresca.')
lote(2,4990,'Flores',['O003','O004','O005'],'sol','regular',['ramo'],
  'Deja entrar el sol y riega al pie, sin mojar los pétalos.')
lote(2,5990,'Flores',['O007'],'suave','regular',['compacta'],
  'Ubica la jardinera donde reciba el sol de la mañana y riega al pie.')
lote(2,6990,'Flores',['O006','O009'],'sol','regular',['colgante'],
  'Deja las guías libres en el borde de la jardinera y revisa el drenaje.')
lote(2,7990,'Suculentas',['X014'],'suave','poco',['arbusto'],
  'En una ventana luminosa, espera a que la mezcla quede seca para volver a regar.')
lote(2,5990,'Suculentas',['X022','X023'],'sol','poco',['compacta'],
  'Usa una mezcla porosa y evita que quede agua bajo los tallos.')
lote(2,7990,'Suculentas',['X034'],'sol','poco',['roseta'],
  'Aclimata la roseta al sol poco a poco. Evita que quede agua en el centro.')
lote(2,3990,'Interior',['O082','O087'],'indirecta','regular',['colgante'],
  'Busca una ventana con visillo. Espera a que se oree la capa superior de la tierra.')

lote(2,5990,'Aromáticas',['F060'],'suave','frecuente',[],
  'Busca una esquina de sol suave y mantén la humedad pareja alrededor de la corona.')
lote(2,6990,'Interior',['X043'],'indirecta','poco',['suculenta','dibujo'],
  'Colócala cerca de una ventana luminosa. Deja secar la tierra por completo antes de regar.')

// 3. De la jardinera al huerto. Se suman enredaderas, flores de corte y esquejes.
lote(3,4990,'Huerta',['F013','F003','F005'],'sol','regular',['tierra'],
  'Afloja el suelo y retira las piedras. Mantén la humedad uniforme al engordar la raíz.')
lote(3,5990,'Huerta',['F004'],'sol','regular',['hojas','grande'],
  'Deja espacio para que se cierre la cabeza y evita los cambios bruscos de humedad.')
lote(3,4990,'Huerta',['F011','F012'],'suave','frecuente',['hojas','roseta'],
  'Busca un lugar fresco con sol de mañana y evita que el sustrato se seque del todo.')
lote(3,4990,'Huerta',['F017','F026'],'sol','regular',['tierra','compacta'],
  'Usa suelo suelto y drenante. Vigila que la base del bulbo no quede encharcada.')
lote(3,5990,'Huerta',['F018'],'sol','regular',[],
  'Añade tierra de a poco alrededor del tallo sin tapar las hojas del centro.')
lote(3,6990,'Huerta',['F031','F032'],'sol','regular',['picante'],
  'Trasplanta al sol cuando pase el frío y afirma las ramas cargadas de frutos.')
lote(3,4990,'Huerta',['F049','F051'],'sol','regular',['vaina'],
  'Cuida el riego durante la floración y el llenado de las vainas.')
lote(3,5990,'Huerta',['F050'],'suave','regular',['vaina','trepadora'],
  'Prepara un soporte para los zarcillos y mantén fresco el suelo.')
lote(3,6990,'Huerta',['F042'],'sol','frecuente',['trepadora'],
  'Guía los tallos sobre un tutor y riega al pie con frecuencia.')
lote(3,6990,'Huerta',['F045'],'sol','frecuente',['grande'],
  'Deja sitio para las hojas anchas y mantén húmeda la tierra sin mojar el follaje.')
lote(3,7990,'Aromáticas',['F057','F058'],'sol','poco',['arbusto'],
  'Busca un rincón soleado. Comprueba que la superficie esté seca antes de regar.')
lote(3,7990,'Frutales',['F061'],'suave','frecuente',['compacta','baya','colgante'],
  'Mantén la tierra fresca y deja la corona al nivel del suelo.')
lote(3,5990,'Flores',['O008','O016'],'sol','regular',['ramo'],
  'Separa las plantas para que las varas reciban sol y riega al pie.')
lote(3,6990,'Flores',['O010','O011'],'sol','regular',['ramo','aroma'],
  'Busca un bancal soleado, con tierra suelta y buen drenaje.')
lote(3,4990,'Flores',['O012','O015'],'sol','regular',['compacta'],
  'Deja espacio para que se ensanchen las matas. Riega cerca de la base.')
lote(3,5990,'Flores',['O013','O014'],'sol','regular',[],
  'Elige un sitio soleado desde el principio y evita remover las raíces.')
lote(3,6990,'Flores',['O022','O024'],'sol','regular',[],
  'Resguarda los brotes de las heladas y riega cuando se seque la superficie.')
lote(3,7990,'Flores',['O023'],'sol','regular',['colgante'],
  'Deja los tallos colgar por el borde. Protege la jardinera de las heladas.')
lote(3,6990,'Flores',['O028','O029'],'sol','poco',[],
  'Dale sol y deja secar la parte alta del sustrato antes de volver a regar.')
lote(3,7990,'Suculentas',['X002','X003','X005','X006'],'suave','poco',['compacta','roseta'],
  'Acostumbra la roseta al sol de mañana y riega solo cuando se seque la mezcla.')
lote(3,6990,'Suculentas',['X008','X009'],'sol','poco',['compacta','roseta'],
  'Deja sitio para los hijuelos y evita el agua atrapada bajo la roseta.')
lote(3,6990,'Suculentas',['X016','X017','X019','X021'],'suave','poco',['compacta'],
  'Busca mucha claridad y un sustrato poroso que se seque entre riegos.')
lote(3,7990,'Suculentas',['X025','X031','X033'],'sol','poco',['flores','compacta'],
  'Dale buena luz para florecer y no dejes agua en el plato.')
lote(3,7990,'Cactus',['X066','X072'],'sol','poco',['compacta'],
  'Ventila la vitrina y deja que la mezcla mineral se seque entre riegos.')
lote(3,6990,'Interior',['O083','O095'],'indirecta','regular',['colgante'],
  'Deja caer los brotes desde una repisa con luz filtrada y evita el agua estancada.')
lote(3,7990,'Interior',['O086'],'indirecta','poco',['compacta'],
  'Busca luz filtrada y espera a que se oree la tierra antes de regar.')
lote(3,8990,'Interior',['O088','O089'],'indirecta','regular',['arbusto'],
  'Deja que se seque la capa alta y evita el sol fuerte sobre las hojas.')

lote(3,4990,'Huerta',['F101','F102'],'suave','frecuente',['hojas'],
  'Dale tierra fértil y luz de mañana. Revisa si hay babosas entre las hojas.')
lote(3,7990,'Interior',['X044','X049'],'indirecta','poco',['suculenta'],
  'Dale luz filtrada y espera a que se seque la tierra. Retira el exceso de agua del plato.')
lote(3,6990,'Suculentas',['X045','X048'],'indirecta','poco',['interior','compacta','dibujo'],
  'Elige un estante bien iluminado y una mezcla porosa que seque entre riegos.')
lote(3,7990,'Cactus',['X087'],'sol','poco',['fruta'],
  'Acostumbra las palas al sol de a poco y revisa que salga el agua de la maceta.')
lote(3,6990,'Cactus',['X088'],'sol','poco',['compacta'],
  'Aclimata la planta al patio soleado y deja secar la mezcla antes de volver a regar.')

// 4. Huertos grandes, flores de estación y colecciones de poco riego.
lote(4,8990,'Huerta',['F009'],'suave','frecuente',[],
  'Cuida que la humedad sea constante mientras se engrosan las pencas.')
lote(4,8990,'Huerta',['F015','F016'],'sol','regular',['tierra'],
  'Desarma los terrones antes de sembrar y mantén húmedo el surco.')
lote(4,9990,'Huerta',['F020','F021','F022'],'suave','regular',['tierra'],
  'Usa un bancal fresco y profundo. Mantén el riego mientras crecen los tubérculos.')
lote(4,8990,'Huerta',['F023','F024','F025'],'sol','regular',['tierra'],
  'Deja tierra suelta y profunda bajo los brotes. Evita que se anegue el bancal.')
lote(4,9990,'Huerta',['F033'],'suave','regular',['picante','arbusto'],
  'Evita tanto el calor fuerte como las heladas y conserva una humedad pareja.')
lote(4,8990,'Huerta',['F034','F035','F036','F037'],'sol','regular',[],
  'Elige el sector cálido del huerto y comprueba que el agua drene bien.')
lote(4,7990,'Huerta',['F039','F040','F041'],'sol','regular',[],
  'Reserva espacio en una zona soleada con suelo fértil y aireado.')
lote(4,9990,'Huerta',['F043','F044'],'sol','frecuente',['fruta'],
  'Deja sitio para que las guías se extiendan. Riega siempre al pie.')
lote(4,8990,'Huerta',['F046','F047','F048'],'sol','frecuente',['grande'],
  'Extiende las guías sobre suelo con compost y mantén el riego al pie.')
lote(4,6990,'Huerta',['F052','F053','F054'],'sol','regular',['vaina'],
  'Cuida el drenaje y evita los cambios bruscos de humedad al formar vainas.')
lote(4,11990,'Frutales',['F062'],'suave','frecuente',['baya','compacta','colgante'],
  'Dale sol de mañana y un suelo que retenga humedad sin formar charcos.')
lote(4,9990,'Huerta',['F063','F064'],'suave','regular',[],
  'Prepara un bancal con buen drenaje y deja espacio entre las plantas.')
lote(4,11990,'Frutales',['F066','F067'],'suave','regular',['baya','arbusto'],
  'Deja que circule aire entre las ramas y mantén pareja la humedad.')
lote(4,9990,'Flores',['O017'],'sol','regular',['aroma','ramo','trepadora'],
  'Prepara una guía para los zarcillos y lleva el agua a la base.')
lote(4,8990,'Flores',['O018','O019','O020'],'sol','regular',['ramo'],
  'Riega al pie en un bancal soleado y deja las flores al aire.')
lote(4,8990,'Flores',['O025','O030'],'sol','poco',['arbusto'],
  'Resguarda el macetero de las heladas y deja secar la superficie entre riegos.')
lote(4,11990,'Flores',['O026','O032'],'sol','regular',['arbusto'],
  'Dale un sitio soleado y revisa el envés de las hojas antes de regar.')
lote(4,9990,'Flores',['O031'],'sol','regular',['ramo'],
  'Deja espacio entre las flores y riega cuando la capa superior esté seca.')
lote(4,11990,'Flores',['O033','O034','O036'],'sol','regular',['trepadora','aroma'],
  'Ofrece un soporte a los tallos jóvenes y protege los esquejes del frío.')
lote(4,8990,'Flores',['O037'],'suave','frecuente',['compacta'],
  'Resguarda las hojas del sol de la tarde y conserva el suelo fresco.')
lote(4,11990,'Flores',['O045','O048'],'sol','regular',['ramo'],
  'Reduce el agua al entrar en reposo. Evita que se empape la base.')
lote(4,9990,'Flores',['O051','O052','O054'],'sol','regular',[],
  'Elige terreno drenante y revisa la humedad durante el crecimiento.')
lote(4,11990,'Interior',['O079'],'indirecta','regular',['grande','arbol'],
  'Busca una ventana luminosa con cortina. Deja orear el sustrato entre riegos.')
lote(4,11990,'Interior',['O080'],'indirecta','frecuente',['flores','grande'],
  'Revisa la tierra cuando decaigan las hojas. Evita que se acumule agua en el plato.')
lote(4,8990,'Interior',['O094'],'indirecta','regular',['dibujo','compacta'],
  'Busca luz filtrada para el follaje y deja aire en la mezcla.')
lote(4,9990,'Suculentas',['X004','X007','X013'],'suave','poco',['compacta','roseta'],
  'Riega la tierra sin mojar la roseta. Revisa que las hojas bajas estén firmes.')
lote(4,9990,'Suculentas',['X010','X011'],'suave','poco',['arbusto','roseta'],
  'Dale sol de mañana y espacio para que las rosetas se abran sin tocarse.')
lote(4,8990,'Suculentas',['X015','X018','X027','X028'],'suave','poco',[],
  'Usa un sustrato poroso y espera a que se seque antes de volver a regar.')
lote(4,11990,'Suculentas',['X020'],'suave','poco',['colgante'],
  'Deja colgar los tallos sin rozar las hojas y comprueba que el sustrato se seque.')
lote(4,8990,'Suculentas',['X024','X030','X032'],'sol','poco',['flores'],
  'Deja los tallos a plena luz y comprueba que el agua salga de la maceta.')
lote(4,9990,'Suculentas',['X026','X029'],'suave','poco',['compacta'],
  'Evita mojar el vello de las hojas. Riega sobre la mezcla ya seca.')
lote(4,9990,'Suculentas',['X035','X036','X037'],'sol','poco',['roseta'],
  'Combina grava con mezcla porosa. Acostumbra las hojas al sol de forma gradual.')
lote(4,9990,'Cactus',['X064','X065','X068','X069','X071'],'sol','poco',['compacta'],
  'Ventila el estante y deja pausas secas más largas durante el reposo.')

lote(4,11990,'Frutales',['F092','F093','F094'],'sol','poco',['arbol'],
  'Deja espacio para el árbol y riega en profundidad cuando se seque el suelo.')
lote(4,13990,'Frutales',['F095'],'sol','regular',['trepadora'],
  'Guía los sarmientos sobre un soporte soleado y deja que el agua drene antes de repetir.')
lote(4,13990,'Jardín',['O067','O068','O069','O073'],'sol','regular',['arbol'],
  'Reserva espacio para la copa adulta. Acompaña el arraigo con riegos regulares.')
lote(4,11990,'Flores',['O074'],'sol','poco',[],
  'Usa suelo de drenaje rápido en un lugar luminoso. Vigila la humedad al establecerse.')
lote(4,11990,'Interior',['O096'],'indirecta','frecuente',['colgante'],
  'Pon el helecho en un ambiente húmedo con luz difusa y evita los charcos.')
lote(4,11990,'Jardín',['X042'],'sol','poco',['arbol','roseta'],
  'Deja espacio sobre la corona y aclimata las hojas al sol del patio.')
lote(4,11990,'Suculentas',['X046','X047'],'indirecta','poco',['interior','compacta'],
  'Evita el sol directo sobre las hojas. Deja que se seque la mezcla aireada entre riegos.')
lote(4,11990,'Suculentas',['X050','X051','X052'],'indirecta','poco',['interior','colgante'],
  'Deja libres las guías junto a una ventana clara. Espacia el riego para que respire la raíz.')
lote(4,9990,'Cactus',['X083','X084','X085','X086'],'sol','poco',[],
  'Dale espacio vertical y sol gradual. Revisa si aparecen conchuelas sobre el tallo.')
lote(4,11990,'Cactus',['X089','X090'],'indirecta','regular',['interior','colgante','flores'],
  'Filtra la luz y riega sobre corteza aireada. Deja escurrir el agua por completo.')
lote(4,13990,'Cactus',['X091'],'indirecta','regular',['interior','colgante'],
  'Deja caer los tallos en luz tamizada y mantén la corteza húmeda sin empaparla.')

// 5. Frutales, bulbos y follaje de interior. Importan el reposo y el drenaje.
lote(5,15490,'Huerta',['F027','F028','F029'],'indirecta','frecuente',['tierra'],
  'Resguarda los brotes en el invernadero cálido con luz filtrada y tierra aireada.')
lote(5,13990,'Huerta',['F065'],'suave','regular',['grande'],
  'Deja sitio para las hojas grandes y evita que se estanque el agua en la corona.')
lote(5,15490,'Frutales',['F068','F069','F070'],'suave','regular',['baya','arbusto'],
  'Cuida la humedad en un sitio de sol moderado y revisa el envés de las hojas.')
lote(5,17990,'Frutales',['F073','F075','F076'],'sol','regular',['arbol','citrico'],
  'Protege los brotes del frío. Riega a fondo y deja drenar antes de repetir.')
lote(5,17990,'Frutales',['F079','F080','F081'],'sol','regular',['arbol'],
  'Reserva suelo profundo a pleno sol. Mantén el riego parejo en verano.')
lote(5,21990,'Frutales',['F082','F083','F085','F086'],'sol','regular',['arbol','flores'],
  'Busca un lugar de invierno frío, suelo profundo y buena luz para la floración.')
lote(5,17990,'Frutales',['F087','F088','F089','F090'],'sol','regular',['arbol','secos'],
  'Deja espacio para las raíces y revisa las ramas por si aparecen escamas.')
lote(5,13990,'Flores',['O027','O035'],'sol','regular',['trepadora'],
  'Guía las ramas con un soporte firme y protege los esquejes de las heladas.')
lote(5,15490,'Flores',['O038','O039'],'suave','frecuente',['arbusto'],
  'Busca un patio a salvo del sol de tarde. Conserva el suelo fresco sin saturarlo.')
lote(5,17990,'Flores',['O044','O047'],'suave','regular',['ramo'],
  'Usa tierra suelta y reduce el riego cuando el bulbo entre en reposo.')
lote(5,15490,'Flores',['O046','O049'],'suave','regular',['ramo','aroma'],
  'Evita la humedad estancada en la base y reduce el agua tras el ciclo de hojas.')
lote(5,13990,'Flores',['O050'],'suave','regular',['compacta'],
  'Busca una jardinera luminosa y disminuye el riego durante el reposo del cormo.')
lote(5,15490,'Flores',['O053','O058'],'sol','regular',['ramo'],
  'Mantén el suelo drenado y revisa los brotes tiernos por si aparecen babosas.')
lote(5,15490,'Flores',['O056','O057'],'sol','regular',['grande'],
  'Reserva espacio para las hojas y mantén la tierra húmeda durante el crecimiento.')
lote(5,21990,'Jardín',['O061','O062','O063'],'indirecta','frecuente',['arbol'],
  'Mientras sea joven, filtra la luz. Evita que el sustrato se seque por completo.')
lote(5,17990,'Interior',['O076'],'indirecta','regular',['grande','trepadora'],
  'Guía el tallo por un tutor y deja orear la parte alta de la mezcla.')
lote(5,15490,'Interior',['O077'],'indirecta','regular',['arbol'],
  'Busca una ventana con luz filtrada y revisa los brotes por si hay arañitas.')
lote(5,17990,'Interior',['O081'],'indirecta','regular',['grande','flores'],
  'Dale claridad detrás de una cortina y comprueba que el agua escurra bien.')
lote(5,15490,'Interior',['O090','O091'],'indirecta','regular',['grande'],
  'Usa un sustrato aireado y revisa las hojas junto a una ventana con visillo.')
lote(5,17990,'Interior',['O093'],'indirecta','regular',['flores','compacta','roseta'],
  'Riega junto al borde de la maceta sin mojar la corona. Filtra la luz intensa.')
lote(5,15490,'Suculentas',['X012'],'suave','poco',['compacta','roseta'],
  'Mantén la mezcla mineral suelta y espacia los riegos durante el reposo.')
lote(5,13990,'Suculentas',['X038','X039','X040'],'sol','poco',['roseta','grande'],
  'Deja espacio para la roseta y evita que la corona retenga agua.')
lote(5,13990,'Cactus',['X061','X070'],'sol','poco',[],
  'Ventila bien el cultivo y evita los riegos seguidos durante el reposo.')
lote(5,17990,'Cactus',['X062','X067'],'sol','poco',['compacta'],
  'Vigila la base del tallo y deja que se seque el sustrato mineral entre riegos.')
lote(5,21990,'Cactus',['X077','X078'],'sol','poco',['compacta','flores'],
  'Da luz y ventilación a los ejemplares de vivero. Deja pausas secas largas.')
lote(5,17990,'Cactus',['X079','X080'],'sol','poco',[],
  'Reserva altura para el tallo. Usa un sustrato mineral muy drenante.')

lote(5,21990,'Frutales',['F091'],'sol','regular',['arbol'],
  'Busca un huerto con invierno frío y deja suelo profundo para las raíces.')
lote(5,17990,'Frutales',['F098'],'sol','regular',['arbol'],
  'Elige un rincón soleado a resguardo del viento y mantén pareja la humedad.')
lote(5,21990,'Frutales',['F100'],'sol','regular',['trepadora'],
  'Guía la planta por un parrón protegido del viento y deja sitio para la polinizante.')
lote(5,21990,'Jardín',['O064','O065','O066'],'indirecta','frecuente',['arbol'],
  'Protege el plantín con luz tamizada y conserva fresco el sustrato orgánico.')
lote(5,17990,'Jardín',['O072'],'sol','regular',['arbol'],
  'Dale espacio y suelo drenante. Revisa el riego durante el arraigo.')
lote(5,21990,'Jardín',['O075'],'sol','poco',['roseta','flores'],
  'Reserva un sitio amplio y luminoso para la roseta y evita el exceso de agua en la base.')
lote(5,21990,'Flores',['O101'],'sol','regular',['trepadora'],
  'Ofrece una reja a los zarcillos y conserva la tierra fértil con humedad moderada.')
lote(5,17990,'Interior',['X053','X054'],'indirecta','poco',['colgante','flores'],
  'Deja sitio a los tallos que cuelgan y espera a que se oree bien la mezcla antes de regar.')
lote(5,17990,'Interior',['X094','X095'],'indirecta','regular',['roseta','flores'],
  'Busca luz filtrada y buena circulación de aire. Revisa el centro de la roseta.')
lote(5,15490,'Interior',['X096'],'indirecta','regular',['compacta'],
  'Cultiva sin tierra. Humedece las hojas y deja que se sequen en un lugar ventilado.')
lote(5,21990,'Cactus',['X081','X082'],'sol','poco',[],
  'Ventila los ejemplares de vivero y deja pausas secas largas en la mezcla mineral.')
lote(5,21990,'Cactus',['X092'],'indirecta','regular',['trepadora','flores'],
  'Dale un soporte en el invernadero ventilado y deja escurrir la corteza después del riego.')
lote(5,21990,'Cactus',['X093'],'suave','regular',['trepadora','fruta','flores'],
  'Busca un sitio cálido y luminoso. Sostén los tallos con un tutor robusto.')

// 6. Encargos de colección. Un precio alto implica cuidados de máxima exigencia.
lote(6,28990,'Frutales',['F071','F072'],'suave','frecuente',['baya','arbusto'],
  'Elige suelo ácido y aireado. Mantén las raíces frescas sin encharcar.')
lote(6,28990,'Frutales',['F074','F077','F078'],'sol','regular',['citrico','arbol'],
  'Resguarda del frío los brotes y revisa las hojas por si aparecen galerías.')
lote(6,32990,'Frutales',['F084'],'sol','regular',['arbol','flores'],
  'Busca un huerto soleado de invierno frío y mantén parejo el riego en verano.')
lote(6,32990,'Flores',['O040','O041','O043'],'suave','frecuente',['arbusto'],
  'Usa un sustrato ácido y drenante. Protege las flores del sol de tarde.')
lote(6,37990,'Flores',['O042'],'suave','frecuente',['arbusto','aroma'],
  'Revisa la humedad de la mezcla ácida. Mantén los botones a salvo del sol fuerte.')
lote(6,37990,'Flores',['O055'],'suave','regular',['ramo'],
  'Cuida el drenaje en la corona y revisa con frecuencia los brotes tiernos.')
lote(6,44990,'Flores',['O059'],'sol','poco',[],
  'Elige suelo con mucho drenaje y reduce el agua durante el reposo de verano.')
lote(6,54990,'Flores',['O060'],'indirecta','frecuente',['trepadora'],
  'Guía los tallos bajo luz tamizada. Mantén fresco el sustrato sin ahogar las raíces.')
lote(6,28990,'Interior',['O078'],'indirecta','regular',['arbol','grande'],
  'Filtra la luz con una cortina y espera a que se oree la capa superior del sustrato.')
lote(6,32990,'Interior',['O084','O085','O092'],'indirecta','frecuente',['dibujo'],
  'Mantén humedad ligera en la mezcla aireada y protege el dibujo de las hojas del sol.')
lote(6,37990,'Suculentas',['X041'],'sol','poco',['roseta','dibujo'],
  'Aclimata la roseta al sol por etapas y deja secar la grava antes de volver a regar.')
lote(6,32990,'Cactus',['X063'],'sol','poco',['compacta'],
  'Controla el drenaje en la base y deja pausas secas más largas en reposo.')
lote(6,44990,'Cactus',['X074','X075'],'sol','poco',['compacta'],
  'Mantén ventilado el cultivo de vivero y revisa las raíces antes de volver a regar.')
lote(6,54990,'Cactus',['X073','X076'],'sol','poco',[],
  'Usa mezcla mineral con drenaje rápido y deja pausas secas largas entre riegos.')

lote(6,32990,'Frutales',['F096','F097','F099'],'sol','regular',['arbol'],
  'Protege los plantines del viento fuerte y vigila que las raíces no queden encharcadas.')
lote(6,44990,'Jardín',['O070','O071'],'sol','regular',['arbol'],
  'Dale terreno amplio y drenante. Evita los cambios bruscos de humedad al establecerse.')
lote(6,28990,'Interior',['O097'],'indirecta','frecuente',['compacta'],
  'Filtra la luz y mantén húmeda la fibra. Vigila que no se sequen las puntas.')
lote(6,37990,'Interior',['O098','O099','O100'],'indirecta','regular',['flores'],
  'Revisa las raíces de la orquídea. Humedece la corteza aireada y deja que escurra.')
lote(6,37990,'Suculentas',['X055','X056','X057'],'sol','poco',['compacta','dibujo'],
  'Aclimata la planta a la luz y suspende el riego mientras absorbe las hojas viejas.')
lote(6,32990,'Suculentas',['X058','X059','X060'],'sol','poco',['compacta'],
  'Revisa si la planta está en reposo antes de regar. Evita el exceso de agua en la mezcla mineral.')
lote(6,32990,'Jardín',['X097','X098','X099'],'sol','frecuente',['roseta'],
  'Aclimata al sol poco a poco y conserva la mezcla ácida húmeda con agua de lluvia.')
lote(6,44990,'Jardín',['X100'],'indirecta','frecuente',['colgante'],
  'Filtra la luz y humedece la fibra con agua baja en sales sin sumergir las raíces.')

export const porId = Object.fromEntries(catalogo.map(p=>[p.id,p]))
