import {colgantes} from '../aereas/catalogo.js'
import {rasgos} from '../barrio/catalogo.js'
import {tipoDe} from '../cosechas/motor.js'
import {comercial} from '../vivero/catalogo.js'

// Cada uso pertenece a una ficha comercial, incluso cuando dos cultivos
// comparten nombre científico. La técnica se comparte solo si sirve para ambos.
// Referencias específicas en f.fuentes, f.fuente y f.referencia.
// Técnicas de apoyo: https://www.rhs.org.uk/propagation/softwood-cuttings
// https://www.rhs.org.uk/propagation/semi-ripe-cuttings
// https://www.rhs.org.uk/propagation/leaf-cuttings
// https://www.rhs.org.uk/plants/types/bulbs/growing-guide
// https://extension.psu.edu/growing-fruit-plants-from-seed
const fichas=new Map()
function guia(metodo,multiplicar,usos){
 for(const [clave,uso] of Object.entries(usos))fichas.set(clave,{metodo,multiplicar,uso})
}

// Hojas, raíces y órganos de reserva
guia('Semilla','Siembra a poca profundidad en tiempo fresco. Aclara los brotes para que cada roseta tenga espacio. Repite la siembra por tandas para escalonar la cosecha.',{
 F001:'Para ensaladas de hojas tiernas. Retira las hojas exteriores y conserva el centro de la roseta para que rebrote.',
 F002:'Da hojas tiernas para ensaladas y hojas más desarrolladas para saltear. Córtalas antes de que suba la vara floral.',
 F006:'Aporta un toque picante a la ensalada. Las hojas jóvenes son más suaves que las de una planta que ya florece.',
 F011:'Su cogollo de sabor amargo aporta color y textura a una ensalada. Espera a que el centro se cierre.',
 F012:'Da una ensalada con dos texturas. Las hojas de afuera son firmes y las del corazón, más tiernas.',
 F102:'Sus hojas recortadas dan volumen a las mezclas de ensalada. Cosecha por fuera para conservar el brote central.'
})
guia('Semilla','Cada bolita del sobre es un glomérulo que puede dar varios brotes. Siembra en tierra suelta y corta los brotes sobrantes a ras del suelo para dejar uno por sitio.',{
 F003:'Para cosechar la raíz engrosada y darle color a la ensalada. Es de la misma especie que la acelga.',
 F101:'Se cultiva por las hojas y las pencas carnosas. Corta primero las de afuera y deja que el centro se renueve.'
})
guia('Semilla','Parte en almácigo fresco. Trasplanta con el cepellón entero cuando aparezcan varias hojas verdaderas. Deja espacio alrededor de la cabeza y el centro descubierto.',{
 F004:'Para ensaladas crujientes y guisos. Las hojas interiores apretadas forman la cabeza que se cosecha entera.'
})
guia('Siembra directa','Siembra en hileras poco profundas y aclara pronto. El espacio libre permite que engrose la parte enterrada. Haz tandas pequeñas para cosechar a tiempo.',{
 F005:'Da una raíz de sabor suave para sopas y guisos. Cosecha antes de que el centro se vuelva fibroso.',
 F014:'Para quien quiere raíces crujientes y algo picantes en su huerta. Cosecha cuando el hombro esté bien formado.'
})
guia('Siembra directa','Siembra en el lugar definitivo, en un surco fino y sin piedras. Humedece con niebla hasta que brote. Corta al ras las plántulas que sobren para evitar doblar las raíces vecinas.',{
 F013:'Una raíz dulce para ensaladas o guisos. Conviene un recipiente profundo para que la punta crezca recta.',
 F015:'Su raíz de color marfil aporta dulzor a sopas y asados. La semilla fresca da mejores resultados.',
 F016:'Para una huerta de raíces largas. Afloja la tierra a ambos lados antes de sacar la raíz para que salga entera.'
})
guia('Semilla','Siembra con una cubierta fina en lugar fresco. Mantén la superficie húmeda durante la germinación. Para obtener nuevas plantas vuelve a sembrar, aunque el centro brote después del corte.',{
 F007:'Sus hojas aromáticas sirven para terminar un pebre. Haz varias siembras, porque al florecer produce menos hojas tiernas.',
 F008:'Condimento de hoja lisa o crespa. Corta los pecíolos exteriores junto a la base para renovar el manojo.',
 F009:'Las pencas crujientes sirven para ensaladas y las hojas dan aroma al caldo. Deja el corazón libre al trasplantar.'
})
guia('División de mata','Siembra las semillas en almácigo. Más adelante puedes separar la mata adulta en grupos pequeños con raíces propias y replantarlos a la misma altura.',{
 F010:'Las hojas huecas y la base tierna sirven para aliñar. La mata va formando nuevos tallos junto a los antiguos.'
})
guia('Semilla','Haz un almácigo con una capa fina de tierra. Separa los plantines cuando el tallo esté firme. Conserva las raíces extendidas y las hojas centrales libres.',{
 F017:'Se cultiva por el bulbo de capas carnosas. Deja libre la parte superior mientras engorda y observa cuándo se dobla el cuello.',
 F018:'El fuste claro se usa en sopas y guisos. Arrima tierra poco a poco a la base, sin dejar que se meta entre las hojas.'
})
guia('Semilla botánica','La semilla TPS es diminuta. Cúbrela apenas y trasplanta el cepellón a tierra profunda. En cultivo tradicional también se planta un tubérculo de siembra con yemas para conservar la variedad.',{
 F019:'Para cosechar papas bajo tierra. Los tubérculos crecen en los extremos de tallos subterráneos llamados estolones.'
})
guia('Tubérculo','Reserva un tubérculo sano con yemas visibles. Pon los brotes hacia arriba en tierra suelta y cúbrelos. Deja espacio alrededor del pie para que se desarrollen nuevos tubérculos.',{
 F020:'Cultivo andino para cosechar tubérculos anillados. Se reconocen por sus pliegues y los ojos que hay entre ellos.',
 F021:'Produce tubérculos lisos de colores para guisos. Las guías se extienden a ras del suelo antes de la cosecha.',
 F022:'Combina una guía trepadora que puedes conducir en una reja con una cosecha subterránea de tubérculos cónicos.',
 F023:'Para el fondo del huerto por sus tallos altos. Cultívalo en un sector delimitado, pues los tubérculos que queden pueden rebrotar.'
})
guia('Esqueje de guía','Toma una guía sana, retira sus hojas inferiores y entierra dos nudos en tierra tibia. Deja la punta con hojas al aire y mantén la tierra ligeramente húmeda hasta el arraigo.',{
 F024:'Para cosechar raíces dulces y carnosas. Sus tallos rastreros necesitan espacio para extenderse.'
})
guia('División de corona','Corta la corona en secciones que lleven yemas y parte de la base. Planta con las yemas arriba. Una raíz de reserva suelta carece de los brotes que necesitas.',{
 F025:'Produce un haz de raíces crujientes y dulces. Guarda aparte la corona que hay sobre ellas para multiplicar la planta.',
 O053:'Flores grandes para el florero. La variedad se conserva al dividir la mata y mantener una yema en cada porción.'
})
guia('Dientes','Separa los dientes de un bulbo sano justo antes de plantar. Conserva la piel y la base de cada uno. Entierra con la punta hacia arriba para que de la base salgan las raíces.',{
 F026:'Condimento de aroma intenso. De un solo diente puede crecer una cabeza completa de ajos.'
})
guia('División de rizoma','Separa un tramo firme con una o dos yemas. Colócalo horizontal, con las yemas hacia arriba, bajo una capa ligera de tierra tibia. Deja sitio a los brotes laterales.',{
 F027:'Su rizoma aromático y picante se usa como condimento. Busca las bifurcaciones bajo la base de los brotes.',
 F028:'El interior anaranjado del rizoma aporta color a los guisos. Forma un grupo de brotes que se abre hacia los lados.'
})
guia('Cormelos','Separa los cormos pequeños de la base cuando tengan una yema. Planta cada uno con el brote hacia arriba en mezcla húmeda y deja libre el centro del follaje.',{
 F029:'Destaca por sus hojas anchas en forma de escudo. El cormo central se rodea de pequeñas reservas laterales.'
})

// Frutos de huerta y granos
guia('Esqueje de brote','Siembra con una cubierta fina y coloca un tutor. Para obtener una copia, corta un brote lateral sano bajo un nudo, retira las hojas inferiores y enraíza la base en sustrato húmedo.',{
 F030:'Para una huerta pequeña con racimos de tomates. Cosecha uno a uno a medida que toman color.'
})
guia('Semilla','Haz un almácigo templado con una cubierta ligera. Mantén la humedad pareja y trasplanta el cepellón cuando tenga hojas verdaderas y haya pasado el frío.',{
 F031:'Ají delgado para pebre o encurtidos. El fruto cambia de verde claro a rojo al madurar.',
 F032:'Su fruto anaranjado aporta color y picor a las salsas. Las ramas se abren y agradecen un apoyo.',
 F033:'Para quien busca un ají carnoso y picante. Se distingue de otros ajíes por sus semillas casi negras.',
 F034:'Para la huerta de verano. Cosecha la berenjena cuando la piel se vea brillante y sostén las ramas cargadas.',
 F035:'Fruto ácido para salsa verde. En una huerta real conviene cultivar dos plantas distintas para facilitar la polinización.',
 F036:'La baya madura sirve para mermeladas y postres. La cubierta que parece un farol se vuelve pajiza.'
})
guia('Siembra directa','Siembra en tierra ya tibia y usa un recipiente profundo. Si partes en almácigo, pasa el cepellón completo al lugar definitivo antes de que se enreden las raíces.',{
 F037:'Las cápsulas tiernas se usan para dar cuerpo a guisos. Cosecha pequeñas, antes de que se vuelvan fibrosas.',
 F039:'Para cosechar choclos dulces. En una huerta real forma un bloque de varias filas para que el viento reparta el polen.'
})
guia('Semilla','Reparte los granos en un surco muy poco profundo y cúbrelos con tierra fina. Después de la emergencia deja solo las plántulas vigorosas, separadas para que ramifiquen.',{
 F040:'Para obtener grano de las panojas. El cambio de color y el secado de la inflorescencia anuncian la madurez.',
 F041:'Sus panojas colgantes dan color a la huerta y producen grano. Reserva sitio al fondo para que no tape las plantas bajas.'
})
guia('Siembra directa','Siembra cada semilla en tierra tibia y suelta. Cuando asomen las dos primeras hojas, dale espacio a la guía. Si necesitas moverla, levanta toda la tierra adherida a las raíces.',{
 F042:'Pepinos crujientes para ensalada. Una malla permite que los zarcillos sujeten la guía y los frutos cuelguen rectos.',
 F043:'Para una cosecha dulce de verano. Deja que las guías se extiendan y evita apoyar los melones sobre tierra mojada.',
 F044:'Fruta de verano para un huerto amplio. Las hojas recortadas dan sombra a los frutos mientras engordan.',
 F045:'Para recoger zapallitos tiernos. La mata queda concentrada y hay que buscar los frutos bajo las hojas grandes.',
 F046:'Su pulpa firme sirve para cazuelas y cremas. Necesita espacio para las guías y los frutos grandes de piel dura.',
 F047:'Zapallo de cuello largo para asar o preparar cremas. Las semillas se concentran en la base abultada.',
 F048:'El fruto maduro y seco se usa en artesanía. Una guía alta permite que se forme la silueta de dos vientres.'
})
guia('Siembra directa','Siembra el grano entero a una profundidad de dos o tres veces su grosor. Evita encharcar la tierra. Para renovar el cultivo, reserva semillas de vainas completamente secas.',{
 F049:'Para cosechar vainas tiernas o porotos secos, según la variedad. Coloca tutor temprano si empieza a trepar.',
 F050:'Da vainas para desgranar. Ofrece una malla fina a los zarcillos mientras los tallos aún están bajos.',
 F051:'Para una huerta de tiempo fresco. Las vainas gruesas contienen habas que se cosechan antes de que se endurezcan.',
 F052:'Legumbre para guisos. Las vainas cortas se abultan cuando el garbanzo empieza a llenar el espacio interior.',
 F053:'Para cosechar lentejas de una mata baja. Deja madurar las vainas planas antes de desgranar.',
 F054:'Las vainas vellosas se agrupan junto al tallo. Para obtener grano seco, deja que la planta complete el ciclo.'
})

// Aromáticas, huerta perenne y frutales
guia('Esqueje tierno','Elige una punta flexible sin flores. Corta bajo un nudo, retira las hojas de abajo e introduce ese nudo en mezcla húmeda. Dale luz filtrada hasta que emita raíces.',{
 F038:'Aromática de hoja para salsas y ensaladas. Despunta encima de un par de hojas para que se ramifique.',
 F055:'Para aliñar con hojas frescas o secas. Corta las puntas antes de que abran todas las flores.',
 O024:'Forma una franja de color en bordes de jardineras. Los ramilletes se elevan sobre las ramas extendidas.',
 O028:'Para macizos de margaritas de centro oscuro. Agrupa varios ejemplares para repetir el contraste de los pétalos.',
 O030:'Para un arbusto redondeado con margaritas. Mantiene la estructura del macizo mientras se renuevan las flores.',
 O031:'Da flores compactas para macetas y ramos de otoño. Los brotes nuevos de la base sirven para renovar la planta.',
 O037:'Para dar color en un rincón resguardado del sol fuerte. Sus tallos tiernos facilitan la multiplicación.',
 O038:'Sus cabezas grandes lucen en un florero ancho. Para enraizar, escoge una rama que aún no tenga botón floral.',
 O039:'Arbusto chileno de flores péndulas que atraen picaflores. Se aprecia mejor donde las ramas puedan arquearse.',
 O094:'Da color incluso sin florecer. Despunta sobre un par de hojas para conseguir una mata compacta.'
})
guia('Esqueje semileñoso','Elige una rama sin flores con la base firme y la punta flexible. Corta bajo un nudo, despeja la parte inferior e insértala en mezcla aireada. Protege del sol fuerte hasta que arraigue.',{
 F056:'Hierba baja para aliños y bordes aromáticos. Las hojas pequeñas se concentran en ramitas cortas.',
 F057:'Para condimentar y formar setos aromáticos. Corta puntas verdes y conserva follaje en la rama madre.',
 F058:'Su hoja aterciopelada y aromática sirve de condimento. Funciona también en un borde de follaje gris.',
 F071:'Bayas para postres y mermeladas. Reserva un recipiente propio para mantener la mezcla ácida.',
 F072:'Arbusto chileno de fruto aromático para mermeladas. También aporta follaje brillante al jardín.',
 F094:'Árbol de follaje plateado para cosechar aceitunas destinadas a conserva o aceite.',
 F100:'Para una pérgola firme que dé sombra y fruta. La mayoría de las variedades necesita un pie polinizador compatible.',
 O021:'Sus espigas perfumadas sirven para ramos secos y saquitos aromáticos. Los esquejes conservan el color de la planta madre.',
 O025:'Para observar cómo cambia el color de las flores en un mismo ramillete. Conviene mantenerla contenida en maceta.',
 O026:'Arbusto de flor grande para un patio resguardado. El centro sobresaliente hace visible la columna de estambres.',
 O027:'Para cubrir un muro luminoso con ayuda de amarres. El color intenso procede de las brácteas que rodean las flores.',
 O032:'Rosal para bordes y ramos. Elige un tallo que haya terminado de florecer para preparar un esqueje.',
 O034:'Para perfumar una entrada o cubrir una reja. Las flores blancas destacan sobre las hojas que conserva todo el año.',
 O040:'Arbusto de hojas lustrosas para un rincón protegido. Su flor de pétalos superpuestos luce también como flor de corte.',
 O041:'Para agrupar flores en macetas de sustrato ácido. Las ramas cortas forman una copa compacta.',
 O042:'Para quien busca flores blancas de perfume intenso. La flor vira a crema a medida que envejece.',
 O043:'Para un macizo de suelo ácido con racimos terminales. Si se cultiva fuera del juego, evita que se disperse.',
 O065:'Árbol chileno de bayas oscuras. Una planta femenina de vivero conserva ese rasgo si se multiplica por esqueje.',
 O077:'Para formar una copa liviana de ramas colgantes en interior. Conviene elegir un lugar luminoso y estable.',
 O079:'Da estructura a un rincón amplio gracias a sus hojas gruesas y brillantes. Para enraizar, conserva una yema con la hoja.',
 O089:'Follaje en forma de paraguas para interior. El despunte favorece la formación de una copa ramificada.',
 O101:'Para guiar por una reja y observar los filamentos de la flor de la pasión. Deja libres los zarcillos nuevos.'
})
guia('Estolón','Fija un nudo de la guía a la superficie de una maceta vecina. Cuando produzca raíces y la nueva mata se sostenga sola, corta la unión. Deja la corona a nivel de la tierra.',{
 F059:'Hierba de aroma fresco para bebidas y aliños. Una maceta propia evita que sus estolones invadan las hierbas vecinas.',
 F061:'Para cosechar frutillas en poco espacio. Los estolones permiten renovar la jardinera con plantas iguales a la madre.',
 F062:'Frutilla chilena para una huerta rastrera. Los hijuelos conservan las características de la selección blanca o roja.',
 O087:'Sus rosetas hijas lucen al caer desde una repisa alta. Se pueden enraizar mientras siguen unidas a la madre.'
})
guia('División de mata','Levanta una mata establecida y separa porciones con brotes y raíces propias. Replanta a la altura original y humedece alrededor de la base para que la tierra se asiente.',{
 F060:'Sus hojas desprenden aroma a limón. Sirven para perfumar bebidas y para formar una mata aromática junto a un sendero.',
 F064:'Para cosechar el botón de la alcachofa antes de que abra. Si lo dejas madurar se verá la floración violeta.',
 F065:'Se cultiva por los pecíolos, usados en repostería. Reserva espacio para las hojas grandes y no las uses en la cocina.',
 O051:'Para repetir esferas de flores a lo largo de un sendero. Las hojas arqueadas cubren el espacio entre las varas.',
 O054:'Para una bordura de flores sucesivas. Cada flor dura un día y una misma vara puede llevar varios botones.',
 O057:'Para un rincón amplio con flores de corte. Las hojas en abanico conservan una silueta marcada entre floraciones.',
 O080:'Para un interior con luz filtrada. La espata blanca destaca entre las hojas y va tomando tonos verdes.',
 O081:'Para quien busca color duradero en interior. La lámina roja que rodea la espiga es una hoja modificada.',
 O084:'Para ver el cambio de inclinación de las hojas entre el día y la noche. Las bandas claras resaltan en luz difusa.',
 O085:'Para observar el plegado nocturno de las hojas. El dibujo de las venas se aprecia mejor mirando la mata desde arriba.',
 O091:'Sirve como separador vegetal en una habitación amplia. Sus cañas agrupadas forman una pantalla de frondas ligeras.'
})
guia('Corona','Planta una corona de vivero con las raíces abiertas y las yemas hacia arriba. Cúbrela por etapas mientras alargan los brotes. Deja crecer el follaje el primer año para fortalecer las reservas.',{
 F063:'Para una huerta perenne. Los turiones jóvenes se cosechan antes de que se abran sus ramificaciones.'
})
guia('Hijuelo de raíz','Busca un brote joven que haya formado raíces junto a la planta madre. Separa la conexión subterránea, levanta con tierra y replanta a la misma altura junto a un soporte.',{
 F066:'Para cosechar bayas de mermelada en hileras. Las cañas se pueden ordenar a lo largo de una espaldera.'
})
guia('Acodo','Dobla una rama flexible hasta la tierra. Fija y cubre un tramo, dejando la punta al aire. Mantén húmedo ese punto y separa de la madre solo cuando tenga raíces propias.',{
 F067:'Para obtener moras de ramas arqueadas. Conduce las cañas en una espaldera y controla los extremos para que no se extiendan.',
 F089:'Arbusto para cosechar avellanas. En el huerto conviene combinar variedades compatibles que florezcan a la vez.',
 O033:'Para perfumar una reja o un arco. Guía las ramas jóvenes antes de que se endurezcan.',
 O035:'Para cubrir una pérgola robusta con racimos colgantes. El acodo conserva la floración de un ejemplar seleccionado.',
 O036:'Para una reja con flores tubulares y aroma al atardecer. Conduce los tallos nuevos entre los apoyos.',
 O060:'Para una celosía en semisombra donde se vean las campanas colgantes. Usa plantas cultivadas en vivero.'
})
guia('Esqueje leñoso','Durante el reposo elige una rama sana del último año. Corta bajo una yema y entierra la base en tierra suelta. Deja yemas sobre el nivel del suelo y espera a que arraigue antes de moverla.',{
 F068:'Bayas rojas para jaleas y decoración de postres. Cosecha el racimo entero para proteger la piel fina.',
 F069:'Sus bayas de aroma intenso sirven para jugos y mermeladas. Las ramas jóvenes renuevan la producción.',
 F070:'Arbusto de fruta pequeña para compotas. Deja paso entre ramas para alcanzar las bayas entre las espinas.',
 F092:'Para cosechar higos y dar sombra con hojas grandes. El esqueje conserva la variedad de la higuera madre.',
 F093:'Para un patio soleado con flores escarlata y granadas. El fruto conserva una pequeña corona al madurar.',
 F095:'Para guiar sobre un parrón y cosechar racimos de uva. Una vara sana de la poda invernal sirve como esqueje.'
})
guia('Injerto','Para conservar la variedad, el vivero une una yema o ramita a un patrón compatible que aporta las raíces. Planta el cepellón al nivel original, con la unión del injerto por encima de la tierra.',{
 F073:'Para limones de jugo ácido y cáscara aromática. Protege el árbol joven en un rincón abrigado.',
 F074:'Sus limones pequeños y fragantes se usan en aliños y bebidas. Reserva un sitio protegido del frío.',
 F075:'Para un huerto de naranjas de mesa o de jugo. El azahar perfuma la copa antes de que aparezcan los frutos.',
 F076:'Para cosechar mandarinas de gajos fáciles de separar. Las ramas flexibles se arquean al cargar fruta.',
 F077:'Para quien busca fruta cítrica grande de sabor entre ácido y amargo. Deja espacio para la copa y los racimos.',
 F078:'Cítrico de frutos pequeños para confituras. Sus óvalos naranjos también destacan en una maceta de patio.',
 F079:'Para cosechar manzanas de mesa o de cocina. En un huerto real suele convenir otra variedad de floración coincidente.',
 F080:'Da peras para postres y conservas. Al planificar el huerto considera otra variedad compatible para la polinización.',
 F081:'Para preparar dulce de membrillo. La fruta aromática gana color al madurar y pierde parte del vello.',
 F082:'Árbol de floración rosada para cosechar duraznos de verano. La fruta se forma sobre brotes del año anterior.',
 F083:'Produce damascos para consumir maduros o secar. La floración temprana agradece protección frente a heladas.',
 F084:'Para cerezas dulces de mesa. Muchas variedades necesitan un cerezo compatible que florezca al mismo tiempo.',
 F085:'Para quien busca guindas ácidas para repostería y mermeladas. Las ramas se arquean con la carga de fruta.',
 F086:'Para ciruelas y fruta deshidratada. La capa opaca que cubre el fruto es una cera natural llamada pruina.',
 F087:'Para cosechar almendras de variedades dulces y disfrutar de la floración temprana en ramas desnudas.',
 F088:'Árbol de sombra y cosecha de nueces para un huerto amplio. La envoltura verde se abre cuando la nuez madura.',
 F090:'Para obtener castañas en otoño. Requiere espacio para la copa y suele rendir mejor con otro castaño compatible.',
 F091:'Para un jardín de color otoñal. Los caquis naranjos pueden quedar visibles en las ramas cuando caen las hojas.',
 F096:'Árbol para cosechar paltas. La variedad injertada permite anticipar el tipo de fruta que dará.',
 F097:'Para fruta de pulpa cremosa en un huerto abrigado. Conviene resguardar las ramas del viento.',
 F098:'Para cosechar racimos de nísperos. El follaje perenne conserva el volumen de la copa durante el invierno.',
 F099:'Árbol de clima cálido para mangos de pulpa aromática. Al crecer, las hojas cobrizas cambian a verde.'
})

// Jardín y flores de corte
guia('Semilla','Siembra en tierra fina y cubre ligeramente. Deja espacio entre los tallos para que circule el aire. Para obtener semillas, deja secar algunas flores en la planta antes de recogerlas.',{
 O001:'Para dar color a una jardinera pequeña. Retira las cabezuelas marchitas para favorecer nuevos botones.',
 O003:'Para un borde de flores cálidas. Las semillas curvadas son fáciles de reconocer cuando se seca la cabezuela.',
 O004:'Da tallos firmes para ramos. Elige una flor cuyo tallo ya se sostenga al moverlo suavemente.',
 O005:'Para dar altura a un macizo sin ocultar las plantas de atrás. El follaje fino deja pasar la luz.',
 O010:'Para ramos perfumados. Los racimos verticales permiten combinarlo con flores de cabeza redonda.',
 O012:'Clavel bajo para borduras y jardineras. El anillo de color en los pétalos destaca al mirarlo de cerca.',
 O016:'Para un jardín de aspecto silvestre o un florero de tallos finos. Sus flores también atraen polinizadores.',
 O019:'Para ramos secos. Corta las ramillas cuando los cálices tengan color y cuélgalas en un sitio ventilado.'
})
guia('Siembra directa','Siembra en el sitio definitivo con una cubierta de tierra de dos veces el grosor de la semilla. Instala el apoyo temprano para evitar dañar las raíces más adelante.',{
 O002:'Para el fondo de la huerta y para observar cómo se abre el disco floral. Reserva una cabezuela para obtener semillas.',
 O009:'Las ramas se extienden por el borde de la jardinera o se guían por una reja baja. Sus hojas parecen escudos.',
 O017:'Trepadora ornamental para ramos perfumados. Sus zarcillos necesitan una malla o ramas delgadas para sujetarse.'
})
guia('Siembra superficial','Esparce las semillas finas en tierra húmeda y presiónalas apenas contra la superficie. Humedece con un pulverizador para evitar que se desplacen y aclara cuando aparezcan hojas verdaderas.',{
 O006:'Para llenar una jardinera de flores en forma de trompeta. Las semillas de un híbrido pueden dar colores distintos.',
 O008:'Sus varas dan altura a un ramo. Al cortar con las primeras flores abiertas quedan botones por desplegar.',
 O013:'Para una franja de aspecto silvestre. Siembra en su ubicación definitiva porque la raíz tolera mal el traslado.',
 O014:'Para dar color a un talud soleado. Siembra directamente en el terreno donde abrirá sus flores en forma de copa.',
 O015:'Forma un cojín bajo y perfumado. Sirve para cubrir el pie de plantas más altas en una jardinera.',
 O018:'Para ramos de textura marcada. Las crestas florales se pueden usar frescas o dejar secar colgadas.',
 O020:'Para conservar el color en ramos secos. Corta cuando se abran las primeras capas de brácteas.',
 O074:'Para un jardín de inspiración desértica. Las varas de flores fucsias se alzan sobre la roseta carnosa.',
 X033:'Forma una alfombra baja de flores de varios colores en una jardinera muy soleada.'
})
guia('Semilla','Cubre las semillas con una capa fina y mantén el almácigo fresco y oscuro hasta que brote. Después acerca las hojas a la luz de forma gradual y trasplanta con su cepellón.',{
 O007:'Para dar color a jardineras de tiempo fresco. Las manchas centrales de los pétalos recuerdan una pequeña máscara.'
})
guia('Esqueje de tallo','Toma una punta sana sin botón floral. Corta por debajo de un nudo, retira las hojas basales y entierra el nudo en una mezcla porosa. Riega con moderación y resguarda del sol intenso.',{
 O011:'Para ramos duraderos y fragantes. El esqueje conserva el color y la forma de una flor doble seleccionada.',
 O022:'Para macetas de balcón. Las bandas circulares de las hojas se ven incluso cuando la planta está entre floraciones.',
 O023:'Para que las ramas caigan por el borde de una jardinera. Las hojas lustrosas recuerdan a las de la hiedra.'
})
guia('Esqueje basal','Separa una roseta lateral con un tramo corto de su base. Quita las hojas dañadas y fija la base en mezcla porosa, dejando el centro completamente libre.',{
 O029:'Para un borde bajo y soleado. Los anillos de color cerca del centro se ven mejor cuando las flores se abren al sol.'
})
guia('Bulbillos','Espera a que el follaje amarillee y separa los bulbillos que se desprendan con facilidad. Plántalos con la punta arriba y la base plana abajo. Los pequeños pueden tardar en florecer.',{
 O044:'Para agrupar flores de primavera o armar ramos de tallos limpios. Las hojas siguen alimentando el bulbo tras la floración.',
 O045:'Para manchas de color al inicio de la primavera. Los bulbos hijos van ampliando el grupo de flores.',
 O046:'Para macetas perfumadas. Una vara reúne muchas flores pequeñas y se aprecia mejor cerca de una ventana.',
 O047:'Para flores de corte blancas y fragantes. Esta azucena se planta cerca de la superficie, con poca tierra sobre el bulbo.',
 O059:'Para recrear una floración del desierto chileno con bulbos de vivero. Las flores rojas salen juntas en la punta de la vara.'
})
guia('Cormelos','Cuando se seque el follaje, separa los cormos pequeños que rodean al nuevo cormo. Planta con la yema hacia arriba en mezcla suelta y cultívalos hasta que ganen tamaño.',{
 O048:'Da largas espigas para floreros altos. Las flores abren desde la base y un tutor ayuda a sostener la vara.',
 O049:'Para ramos perfumados. Las flores se ordenan a lo largo del tramo curvo de la vara.',
 O050:'Para un primer plano de flores bajas. En grupo, las pequeñas copas sobresalen entre las hojas estrechas.'
})
guia('División de rizoma','Tras la floración separa un tramo firme de rizoma con raíces y abanico de hojas. Tiéndelo en horizontal y deja el dorso visible para que reciba luz y se mantenga seco.',{
 O052:'Para destacar el borde de un sendero. Las piezas caídas de la flor llevan una pequeña barba que identifica este grupo de lirios.'
})
guia('División de rizoma','Al comenzar un nuevo ciclo, divide el tallo subterráneo en tramos con raíces y yemas. Replanta en horizontal, a la profundidad que tenía la mata, con el brote hacia arriba.',{
 O056:'Para poner follaje ancho y flores vivas al fondo de un macizo. Las hojas nuevas se desenrollan desde el centro.',
 O058:'Flor chilena para ramos de larga duración. Conserva las raíces carnosas al trasladar la mata.',
 O096:'Para una repisa alta donde las frondas arqueadas puedan caer. Observa cómo se desenrollan los brotes nuevos.',
 O097:'Helecho de textura ligera para un rincón húmedo. Los ejes oscuros destacan entre los abanicos verdes.'
})
guia('División de corona','Durante el reposo separa una porción de corona con varias yemas y raíces carnosas. Deja las yemas apenas bajo la superficie. Una plantación demasiado profunda puede retrasar la floración.',{
 O055:'Para ramos de flores grandes. Corta el botón cuando ya muestre color y empiece a ceder al tacto.'
})

// Árboles y flora chilena
guia('Semilla de vivero','Usa semillas frescas y limpias de un vivero. Siembra en recipientes individuales con humedad estable y luz filtrada. Trasplanta el cepellón entero para proteger las raíces jóvenes.',{
 O061:'Para destacar la corteza color canela en un jardín nativo. Las pequeñas flores claras contrastan con el follaje brillante.',
 O064:'Para un jardín arbolado de follaje brillante. Sus avellanas cambian de verde a rojo y finalmente a pardo.',
 O069:'Para dar sombra persistente en un jardín amplio. Los frutos rojos se ven entre las hojas onduladas.',
 O071:'Árbol de copa ancha para un espacio protegido. El brillo de las hojas resalta al lado de los brotes cobrizos.'
})
guia('Semilla de vivero','En vivero se multiplica por semilla, con germinación a veces lenta o irregular. Para establecerla en el jardín, traslada el cepellón entero y deja el cuello del árbol a la altura original.',{
 O062:'Árbol de follaje perenne para un rincón fresco del jardín chileno. El envés claro se ve cuando se mueven las hojas.',
 O063:'Para atraer picaflores al jardín con sus racimos de flores rojas curvas. Deja espacio para que las ramas se abran.',
 O066:'Para sombra en terrenos amplios. Los planos horizontales de las ramas muestran un follaje muy fino.',
 O068:'Para un jardín de hojas aromáticas y copa compacta. El follaje grueso conserva su presencia durante el año.',
 O072:'Ejemplar de observación del bosque esclerófilo chileno. Identifica el dibujo de los nervios amarillos a distancia.',
 O073:'Para un jardín seco con floración amarilla. Reserva un lugar apartado del paso por sus ramas espinosas.'
})
guia('Semilla de palma','Siembra una semilla de vivero fresca en una mezcla cálida y aireada. Mantén la humedad sin encharcar y espera con paciencia. Una fronda cortada carece de la yema necesaria para generar otra palma.',{
 O070:'Para un jardín de gran escala donde luzca la silueta de la palma chilena. Su crecimiento es lento.',
 O090:'Para un rincón interior de luz filtrada. Las láminas finas de la fronda dibujan una silueta ligera sobre la pared.'
})
guia('Semilla','Usa semillas de vivero. Siembra en superficie con una cubierta fina y protege los brotes del sol fuerte. Pasa cada plántula con el cepellón entero a una maceta individual.',{
 O067:'Para dar sombra en un jardín de clima seco y observar insectos polinizadores en las flores claras.',
 O075:'Para una rocalla chilena amplia. Las hojas con ganchos y la inflorescencia alta se aprecian mejor lejos del paso.'
})

// Plantas de interior
guia('Esqueje con nudo','Corta un tramo de tallo justo debajo del punto donde nace una hoja. Mantén ese nudo en agua o mezcla húmeda y las hojas al aire. Una hoja aislada carece de la yema que forma la guía nueva.',{
 O076:'Para un interior amplio con tutor. Las hojas nuevas van mostrando perforaciones y cortes a medida que la planta madura.',
 O078:'Para un rincón amplio de interior donde se vea el dibujo de las nervaduras claras sobre las hojas en forma de violín.',
 O082:'Para cubrir una repisa con guías colgantes o conducirlas sobre un tutor. El jaspeado amarillo destaca con luz filtrada.',
 O083:'Para formar una cortina de hojas en forma de corazón. También trepa si los nudos encuentran un apoyo.',
 O095:'Para una maceta colgante de follaje rayado. Pinza las puntas largas para favorecer la ramificación en la base.'
})
guia('Esqueje de hoja','Elige una hoja sana de tamaño adulto y conserva parte del pecíolo, el rabillo que la sostiene. Inserta ese extremo en mezcla ligera y húmeda. Separa las plantitas cuando ya tengan raíces.',{
 O086:'Para una mesa pequeña de interior. Las hojas redondas y carnosas contrastan con las espigas finas.',
 O093:'Para una ventana con luz filtrada. Las flores se alzan sobre la roseta compacta y aterciopelada.'
})
guia('Esqueje de caña','Corta una porción de tallo con varios anillos y marca cuál era la parte de arriba. Hunde la base en una mezcla aireada y conserva la humedad ligera hasta que broten las yemas laterales.',{
 O088:'Para dar altura a un rincón de interior. Las hojas forman penachos en los extremos de las cañas anilladas.',
 X042:'Para enmarcar un acceso luminoso con troncos y penachos. Una caña ya arraigada se puede plantar por separado.'
})
guia('Esqueje de hoja','Haz pequeños cortes en las venas principales del reverso de una hoja sana. Apóyala sobre mezcla húmeda y fija las venas contra la superficie. Separa los brotes una vez enraizados.',{
 O092:'Para quien quiere color en interior sin depender de la floración. Los dibujos de plata y borgoña cambian de una hoja a otra.'
})
guia('Hijuelo o keiki','Espera a que un brote de la vara o de la caña forme varias raíces propias. Sepáralo con cuidado, fija las raíces en corteza fina y deja el centro de las hojas por encima de la mezcla.',{
 O098:'Para lucir una vara arqueada en una ventana luminosa. Las raíces aéreas plateadas ayudan a reconocer esta orquídea.',
 O100:'Para observar los racimos que nacen de las cañas. Conserva las cañas antiguas mientras sigan firmes.'
})
guia('División de mata','Divide cuando aparezcan raíces nuevas. Conserva varias bases engrosadas, llamadas pseudobulbos, y un brote activo por grupo. Asienta las raíces en corteza y deja el rizoma en superficie.',{
 O099:'Para una vara de flores pequeñas con aspecto de bailarinas. La ramificación permite que queden suspendidas en distintos planos.'
})

// Suculentas de roseta, tapizantes y colgantes
guia('Hijuelo','Espera a que la roseta lateral tenga raíces propias. Separa la unión de la base y deja secar la herida. Asienta las raíces en mezcla mineral con las hojas bajas por encima de la superficie.',{
 X001:'Para una maceta pequeña de rosetas azuladas. Los brotes laterales permiten formar un grupo alrededor de la madre.',
 X004:'Para apreciar las pequeñas cerdas de las hojas a corta distancia. Funciona como contraste junto a rosetas lisas.',
 X005:'Para una composición geométrica de puntas rojas. El tamaño compacto permite combinarla con otras rosetas.',
 X008:'Para tapizar una rocalla con rosetas hijas. Después de florecer, la roseta madre deja sitio a las nuevas.',
 X009:'Para una colección en miniatura. Los hilos que unen las puntas son parte de la planta.',
 X013:'Para observar una espiga en forma de cono y la sustitución de la roseta central por sus hijuelos.',
 X034:'Para macetas de hojas carnosas. La roseta deja brotes junto al pie que se pueden criar por separado.',
 X035:'Para formar grupos de rosetas altas en un jardín seco. Las espigas rojas sobresalen entre las ramas.',
 X036:'Para un espacio pequeño donde se aprecien las tres filas de hojas y sus bandas claras.',
 X037:'Para un conjunto de rosetas pequeñas con puntos en relieve. Cada hoja termina en un hilo delgado.',
 X038:'Para un jardín amplio de tonos azulados. Las hojas rígidas forman una silueta de lanzas largas.',
 X039:'Para una rocalla grande alejada de las zonas de paso. Las hojas arqueadas llevan dientes en los bordes.',
 X040:'Para un patio resguardado. La roseta de hojas flexibles contrasta con los agaves de puntas rígidas.',
 X045:'Para un rincón de luz filtrada donde se vea el relieve blanco de las bandas sobre las hojas.',
 X046:'Para observar cómo entra la luz por las puntas translúcidas. Se luce en una colección de rosetas pequeñas.',
 X047:'Para una colección de formas singulares. Mira desde arriba las ventanas planas de las dos filas de hojas.',
 X048:'Para una repisa de luz suave. Las hojas moteadas nacen en dos filas y con el tiempo forman grupos.',
 X060:'Para mirar de cerca los dientes blandos que parecen mandíbulas. Deja espacio a los brotes basales.'
})
guia('Esqueje de hoja','Desprende una hoja adulta completa, incluida la base. Deja secar el corte y apóyala sobre mezcla mineral sin enterrarla. Espera a que la nueva roseta eche raíces antes de separarla.',{
 X002:'Para dar contraste a un grupo de rosetas claras con hojas de tonos verde oscuro y vino.',
 X003:'Para mostrar el trazo burdeos que recorre el centro de cada hoja. Luce mejor vista desde arriba.',
 X006:'Para que las rosetas gris lila asomen por el borde de una jardinera. Las puntas vuelven a orientarse hacia la luz.',
 X007:'Para una colección de hojas gruesas y redondeadas. Evita frotar la cera clara que les da su aspecto empolvado.'
})
guia('Esqueje de roseta','Corta una roseta lateral que conserve un tramo de tallo. Deja cicatrizar el corte, fija el tallo en una mezcla porosa y espera al arraigo antes de regar con normalidad.',{
 X010:'Para dar altura a una colección de suculentas. Los tallos desnudos terminan en copas de hojas.',
 X011:'Para una composición de rosetas de borde rojizo a distintas alturas. Se ramifica desde abajo.'
})
guia('Esqueje de tallo','Corta un brote sano bajo un nudo y retira las hojas de la base. Deja que el corte se seque y luego hunde la base en mezcla porosa. Humedece con moderación cuando empiece a enraizar.',{
 X014:'Para formar un pequeño árbol en maceta. Los tallos engrosan con la edad y sostienen hojas ovaladas brillantes.',
 X015:'Para un conjunto de follaje plateado. El borde granate se distingue mejor entre plantas de color verde liso.',
 X016:'Para una repisa donde se vean de perfil las parejas de hojas que rodean el eje como botones.',
 X017:'Para dar textura fina a un jardín en miniatura. Las pequeñas escamas se ordenan en cuatro hileras.',
 X018:'Para observar de cerca el cruce de las hojas en forma de hélice y el contraste con el ramo rojo.',
 X019:'Para formar una copa pequeña con ramas rojizas. La ramificación fina se presta a la formación en bonsái.',
 X020:'Para un colgante alto con trenzas densas de hojas. Evita moverlo de sitio porque se desprenden con facilidad.',
 X021:'Para un borde de rocalla de color cambiante. Las puntas carnosas enrojecen con una exposición gradual.',
 X022:'Para que los tonos cobrizos de las hojas contrasten con otras suculentas en una jardinera soleada.',
 X023:'Para cubrir espacios pequeños entre piedras con un tapiz de tallos bajos y flores amarillas.',
 X024:'Forma un macizo erguido con grandes grupos de flores rosadas para polinizadores. Rebrotará desde la base.',
 X025:'Para una maceta florida de tamaño reducido. Las flores se sostienen por encima de las hojas gruesas.',
 X026:'Para comparar hojas vellosas y lisas en una colección. El borde tiene manchas de color café.',
 X028:'Para un macizo de hojas grises y campanas coral. Los pares de hojas anchas se abren hacia ambos lados.',
 X029:'Para una colección pequeña de hojas vellosas en forma de patitas de oso. Conserva un tramo de tallo al multiplicarla.',
 X030:'Para cubrir una superficie de jardín costero. Sus guías se apoyan en el suelo entre flores magenta.',
 X031:'Para un borde soleado de flores rosadas brillantes. Las guías van cubriendo los espacios entre piedras.',
 X032:'Para dejar caer tallos por el borde de un recipiente. Las flores fucsias nacen junto a las hojas acorazonadas.'
})
guia('Plántulas del borde','Espera a que las pequeñas plantas del borde de la hoja formen raíces. Recógelas al soltarse y apóyalas sobre mezcla porosa. Usa un recipiente propio para contener los brotes.',{
 X027:'Permite observar cómo nacen plantas completas del borde de una hoja. Conviene tenerla aislada de otras macetas.'
})
guia('División de rizoma','Saca la mata y separa el tallo subterráneo en grupos con raíces y brote propio. Deja secar los cortes antes de replantar a la altura original. La división conserva el dibujo de las hojas.',{
 X043:'Para dar altura sin ocupar mucho ancho. La división conserva también la franja amarilla de las variedades con borde.',
 X044:'Para un recipiente de líneas simples donde se distinga el abanico de hojas cilíndricas.',
 X049:'Para un interior de riego espaciado. Los rizomas gruesos almacenan agua para las hojas brillantes.'
})
guia('Esqueje de guía','Corta una guía con varios nudos. Deja orear el corte, apoya los nudos en mezcla porosa y sujétalos sin cubrir las hojas. Cuando echen raíces deja que la punta caiga por el borde.',{
 X050:'Para una maceta colgante de guías con hojas esféricas. La pequeña ventana de cada esfera deja entrar la luz.',
 X051:'Para una cortina de hojas curvas y carnosas. Varios tramos arraigados en la misma maceta dan más volumen.',
 X052:'Para una repisa alta donde se aprecien los corazones jaspeados. Los pequeños tubérculos de los nudos también arraigan.'
})
guia('Esqueje con nudo','Escoge una guía con yema, lejos de los pedúnculos florales. Corta bajo un nudo y apóyalo en una mezcla aireada y algo húmeda. Una hoja sola puede enraizar sin formar una guía nueva.',{
 X053:'Para perfumar un rincón con estrellas de cera. Conserva los tallos cortos de las flores porque pueden volver a florecer.',
 X054:'Para una colección de hojas en forma de corazón. Elige un ejemplar que conserve parte de la guía y una yema.'
})
guia('Semilla','Usa semillas de vivero sobre mezcla mineral fina. Humedece por capilaridad desde la base para que no se desplacen. Mantén luz filtrada y aumenta la ventilación al brotar.',{
 X012:'Para ver cómo se cierra la roseta durante el reposo seco. El cambio de forma permite reconocer ese periodo.',
 X041:'Para una colección de crecimiento lento. Los trazos blancos de las hojas se unen en dibujos geométricos.',
 X055:'Para una colección de piedras vivas. La fisura central deja ver cómo el nuevo par de hojas reemplaza al anterior.',
 X056:'Para comparar las ventanas ramificadas de color gris con el dibujo pardo de otros Lithops.',
 X057:'Para un conjunto de plantas que se confunden con las piedras hasta que aparece la flor amarilla.',
 X058:'Para seguir el ciclo de renovación de las hojas. La envoltura seca del cuerpo protege el par siguiente.',
 X059:'Para observar cómo cada nuevo par de hojas crece cruzado sobre el anterior y deja asomar la flor naranja.'
})

// Cactáceas
guia('Semilla de vivero','Distribuye semillas de vivero en la superficie de una mezcla mineral fina y húmeda. Dales calor suave y luz filtrada. Ventila de forma gradual al germinar y espera a que formen buenas raíces antes de moverlas.',{
 X061:'Para mostrar el contraste entre costillas verdes y espinas doradas. Deja espacio para que se ensanche el barril.',
 X062:'Para una colección de cactus sin espinas visibles. Las costillas dibujan una estrella al mirarlas desde arriba.',
 X063:'Para una maceta pequeña donde luzca el dibujo radial de los puntos blancos sobre el cuerpo aplanado.',
 X068:'Para observar la corona de flores rosadas que rodea la parte alta del cactus entre el vello blanco.',
 X069:'Para una colección baja. Las costillas escalonadas del cuerpo hacen resaltar la flor en forma de copa.',
 X070:'Para estudiar de perfil la espina central en forma de gancho. Reserva un sitio lejos de zonas de paso.',
 X071:'Para agrupar cilindros de alturas distintas cubiertos por una capa de cerdas de tono dorado.',
 X073:'Para una colección del desierto chileno con ejemplares de vivero. La piel ceniza contrasta con las espinas oscuras.',
 X074:'Para una colección compacta de cactus chilenos. Los brotes bajos rodean el cuerpo oscuro de la madre.',
 X075:'Para observar el crecimiento en cojín de las cabezas de color oliva. Conviene un recipiente ancho.',
 X076:'Para destacar el contraste entre la superficie pálida y la lana anaranjada en la punta de cada columna.',
 X077:'Para una rocalla chilena donde se puedan ver los tubos florales rosados cerca de la corona.',
 X078:'Para observar las espinas centrales curvadas y las flores de copa ancha de un cactus chileno.',
 X079:'Para dar altura a un jardín seco chileno. Las columnas crecen casi paralelas desde una base ramificada.',
 X080:'Para una rocalla amplia. Las ramas laterales se inclinan y después vuelven a crecer hacia arriba.',
 X081:'Cactus chileno de fruto ácido para jugos. Sus ramas largas requieren espacio para abrirse hacia arriba.',
 X082:'Para observar el cambio de un tronco espinoso a ramas altas más lisas en un cactus chileno de vivero.',
 X083:'Cactus ornamental de columnas verdes. Sus costillas redondeadas se aprecian mejor con luz lateral.',
 X084:'Para dar textura clara a una colección. Bajo las fibras blancas se esconden espinas rígidas.',
 X085:'Para agrupar columnas plateadas donde destaquen las flores tubulares rojas que nacen por los lados.',
 X086:'Para un jardín de contrastes entre el azul de los tallos y el amarillo de las espinas.'
})
guia('Hijuelo','Cuando un brote lateral esté bien formado, sepáralo de la base con una herramienta limpia. Deja secar la herida y apóyalo en mezcla mineral. Dale luz suave hasta que arraigue.',{
 X064:'Para observar el contraste entre el cuerpo redondo y la flor rosada de tubo largo.',
 X065:'Para una colección de cactus de espinas cortas y flor blanca. Las pequeñas motas claras recorren las costillas.',
 X066:'Para un cuenco donde se puedan extender los tallos en forma de dedal con espinas de tono cobrizo.',
 X067:'Para formar una almohadilla de aspecto plumoso. Mira de cerca cómo se cruzan las espinas blancas.',
 X072:'Para ver flores cerca de la base de los pequeños globos. Deja libre el borde de la maceta para que asomen.'
})
guia('Esqueje de penca','Separa una penca madura por la articulación con pinzas adecuadas. Deja cicatrizar toda la base y apóyala en vertical en una mezcla mineral seca. Humedece con prudencia cuando arraigue.',{
 X087:'Para cosechar tunas. Las flores y los frutos se forman sobre los bordes de las pencas bien desarrolladas.',
 X088:'Ornamental de palas punteadas. Colócala fuera del paso para evitar el roce con las pequeñas espinas.'
})
guia('Esqueje de tallo','Separa un tramo sano por una unión natural. Deja que la superficie del corte se seque. Afirma solo la base en mezcla aireada con corteza y conserva luz filtrada durante el arraigo.',{
 X089:'Para observar las flores que nacen de los extremos de las ramas arqueadas. Los segmentos llevan dientes agudos.',
 X090:'Para un estante donde se vean las estrellas de color sobre segmentos de bordes redondeados.',
 X091:'Para un colgante de textura fina. Las ramas se dividen muchas veces y dejan ver las pequeñas bayas blancas.',
 X092:'Para observar una gran flor blanca de apertura nocturna. Sostén los tallos planos mientras crecen.',
 X093:'Cactus trepador para cosechar pitahayas. Un soporte robusto permite que las ramas se arqueen por encima.'
})

// Bromelias y carnívoras
// https://www.rhs.org.uk/plants/bromeliads/growing-guide
// https://www.rhs.org.uk/plants/types/carnivorous/growing-guide
guia('Hijuelo','Después de la floración espera a que el brote lateral alcance al menos un tercio de la roseta madre. Separa conservando la base, fíjala en mezcla de corteza aireada y deja el centro descubierto.',{
 X094:'Para un interior de luz filtrada. Las brácteas rojas se mantienen visibles cuando las flores pequeñas ya pasaron.',
 X095:'Para combinar follaje plateado y una espiga rosada. Las nuevas rosetas prolongan la vida del conjunto.'
})
guia('Hijuelo aéreo','Deja crecer la roseta hija hasta que mida cerca de la mitad de la madre. Sepárala por la unión y sujétala sin apretarla sobre corteza ventilada. Deja que se seque después de mojarla.',{
 X096:'Para una composición sin tierra. Sus raíces se sujetan al soporte y las escamas de las hojas captan agua.'
})
guia('División','Cuando la mata tenga varias coronas, divide al inicio del crecimiento. Conserva raíces y un brote activo por sección. Replanta en mezcla para carnívoras, pobre en nutrientes, con el brote libre.',{
 X097:'Para observar cómo se cierran las trampas ante una presa. Evita activarlas con los dedos para conservar la energía de la planta.',
 X099:'Para observar trampas en forma de jarro abierto. Las nervaduras rojizas guían la vista hacia la entrada.'
})
guia('Semilla','Esparce semillas frescas sobre mezcla húmeda para carnívoras. Déjalas a la luz sin enterrarlas y conserva la humedad con agua de baja mineralización hasta que se formen las pequeñas rosetas.',{
 X098:'Para observar cómo las gotas pegajosas retienen pequeños insectos y la hoja se curva lentamente.'
})
guia('Esqueje de tallo','Corta una guía sana con varios nudos y quita la hoja de la base. Coloca el nudo inferior en musgo húmedo con buena ventilación y mantén luz filtrada. Las nuevas jarras saldrán de las hojas jóvenes.',{
 X100:'Para observar cómo el extremo de una hoja se transforma en una jarra colgante. Deja espacio debajo de los zarcillos.'
})

// Las acciones se consultan en el motor: algunas cosechas vuelven a la repisa.
// Las tijeras de las aéreas tienen una función distinta de la cosecha manual.
function plantar(f){
 const accion=f.aerea?'Fija el hijuelo en un soporte libre sin tierra. Pulveriza las hojas para iniciar el crecimiento.':f.sobre
  ?'Toma el sobre y mantén clic sobre la tierra nivelada.'
  :'Usa '+(f.inicio==='Corona'?'la ':'el ')+f.inicio.toLowerCase()+' en una maceta con tierra nivelada. Mantén clic para plantar.'
 let paso=''
 if(f.clave==='F019')paso='Trasplanta al cajón y baja el collar. Añade 24 L de mezcla para que se formen las papas.'
 else if(f.clave==='F030')paso='Para producir tomates, usa un bancal profundo o una maceta Patio.'
 else if(colgantes.includes(f.clave))paso='También admite colgantes. Los recortes de la poda van al compost.'
 else if(f.sobre)paso='Si partes en almácigo, trasplanta con la pala cuando el cepellón esté listo.'
 const repisa={
  semillas:'Al cosechar, inclina la cabezuela y frota de lado. Vuelven ocho semillas a la repisa.',
  esqueje:'Para cosechar, arrastra de lado y hacia arriba. Recibes un esqueje en la repisa.',
  hijuelo:'Para cosechar, arrastra de lado y hacia arriba. Recibes un hijuelo en la repisa.'
 }[tipoDe(f)]
 return [accion,paso,repisa].filter(Boolean).join(' ')
}

// Pistas del estudio que añaden información a la descripción adulta.
// Los colores corresponden a las formas ilustradas, con variación entre cultivares.
const pistas={
 F021:'La piel del tubérculo es lisa y moteada.',
 F027:'Cada brote nuevo asoma en forma de lanza.',
 F035:'El cáliz forma una bolsa verde que se tensa al crecer el fruto.',
 F036:'La baya de color ámbar queda dentro de un farol pajizo.',
 F037:'La flor crema da paso a una cápsula erguida.',
 F039:'La panoja está arriba y el choclo con sus sedas sale de un costado.',
 F040:'La panoja se vuelve ocre al madurar.',
 F041:'Del extremo cuelgan largas panojas de color granate.',
 F042:'Los frutos son verdes y cilíndricos.',
 F043:'La cáscara de la variedad reticulada dibuja una red.',
 F044:'Los frutos listados descansan sobre el suelo.',
 F045:'La flor amarilla queda en la punta del fruto joven.',
 F046:'El fruto tiene costillas gruesas y un tallo de textura corchosa.',
 F047:'Un cuello largo de color beige se ensancha en la base.',
 F048:'Tras la flor blanca crece un fruto de doble vientre.',
 F052:'Las vainas son cortas e infladas.',
 F053:'Las vainas son pequeñas y aplanadas.',
 F055:'Las flores se reúnen en cabezuelas rosadas.',
 F057:'Las flores tienen dos labios de color azul pálido.',
 F058:'Las flores lilas contrastan con el follaje gris.',
 F064:'Al abrirse el botón verde aparecen las flores violetas.',
 F068:'Las bayas rojas dejan pasar la luz.',
 F070:'Las ramas llevan espinas junto a las bayas verdes.',
 F071:'La baya azul conserva una pequeña corona en el extremo.',
 F072:'Tras la campana rosada aparece una baya solitaria de color rubí.',
 F074:'El fruto pequeño vira de verde a amarillo.',
 F075:'Las flores blancas dan paso a frutos redondos de color naranja.',
 F076:'La mandarina es achatada y de piel suelta.',
 F078:'Los frutos ovalados se vuelven anaranjados.',
 F080:'Los frutos se estrechan junto al tallo y forman un cuello.',
 F081:'La piel amarilla está cubierta de vello.',
 F082:'Las flores rosadas aparecen antes que las hojas.',
 F084:'Las cerezas a menudo cuelgan de a dos en tallitos largos.',
 F085:'La piel deja pasar la luz.',
 O003:'Las cabezuelas naranjas producen semillas curvas.',
 O004:'Los pétalos rígidos se superponen en pisos de color fucsia.',
 O005:'Las flores de borde rosado parecen flotar sobre el follaje.',
 O006:'La flor forma una trompeta púrpura con el centro más oscuro.',
 O007:'Los cinco pétalos desiguales dibujan una máscara violeta.',
 O008:'Las flores rosadas se abren desde la base de la espiga.',
 O009:'La flor naranja lleva un espolón atrás.',
 O010:'Las flores malva forman racimos erguidos.',
 O011:'Los pétalos rojos terminan en pequeños dientes.',
 O012:'Un ojo carmín destaca en el fondo rosado.',
 O013:'Los pétalos rojos son tan finos como papel.',
 O014:'La copa naranja se cierra en la sombra.',
 O015:'Las diminutas flores blancas forman un cojín.',
 O016:'Las flores exteriores tienen puntas azules dentadas.',
 O017:'Los pétalos laterales parecen alas rosadas.',
 O018:'La inflorescencia forma una cresta ondulada de color carmesí.',
 O019:'Los cálices lilas persisten al secarse.',
 O020:'Las brácteas doradas y rígidas se superponen en capas.',
 O022:'Las flores rojas salen de un punto común.',
 O023:'Los ramilletes rosados sobresalen entre las hojas lisas.',
 O024:'Los ramilletes violetas se levantan sobre el follaje.',
 O025:'Las flores pasan de amarillo a naranja al envejecer.',
 O026:'Una columna de estambres sobresale de la corola roja.',
 O027:'Tres brácteas magenta rodean las pequeñas flores crema.',
 O028:'Una corona blanca rodea el disco azul.',
 O029:'Un anillo oscuro marca la base de los pétalos naranjas.',
 O030:'Los pétalos blancos rodean un disco amarillo.',
 O031:'La cabezuela parece un pompón de color crema.',
 O032:'Los pétalos rosados se abren en espiral.',
 O033:'Cada flor parece una pequeña estrella blanca.',
 O034:'Las flores blancas recuerdan una hélice.',
 O035:'De las ramas cuelgan largos racimos lilas.',
 O036:'De los tubos color crema sobresalen los estambres curvos.',
 O037:'La flor color coral tiene un espolón en la parte posterior.',
 O038:'Los sépalos rosados o azules forman una esfera.',
 O039:'La corola violeta cuelga entre sépalos rojos.',
 O040:'Los pétalos rosados se superponen como tejas.',
 O041:'Hay pequeñas motas en el interior del embudo fucsia.',
 O042:'Los pétalos blancos se abren en espiral.',
 O043:'El racimo lila remata cada brote floral.',
 O044:'Seis piezas forman la copa roja.',
 O045:'La trompeta amarilla apunta hacia un costado.',
 O046:'Las pequeñas campanas azules crecen muy juntas.',
 O047:'Las anteras doradas destacan en las trompetas blancas.',
 O048:'Las flores salmón se abren a un lado de la espiga.',
 O049:'Las flores amarillas salen de la parte curva.',
 O050:'La copa violeta se abre cerca del suelo.',
 O051:'Una esfera de flores azules corona la vara.',
 O052:'Tres piezas de la flor violeta se doblan hacia abajo.',
 O053:'La cabezuela roja crece sobre raíces tuberosas.',
 O054:'Cada flor naranja se abre durante un solo día.',
 O055:'El botón redondo se abre en una copa rosada.',
 O056:'La flor escarlata es asimétrica.',
 O057:'La flor naranja y azul sale de una bráctea con forma de barca.',
 O058:'Las piezas internas de la flor tienen rayas.',
 O059:'Las flores rojas forman una corona de tubos.',
 O060:'La campana colgante tiene textura de cera.',
 O061:'La corteza se desprende en placas pequeñas.',
 O062:'Las flores blancas parecen estrellas.',
 O063:'Los tubos rojos curvados nacen en racimos.',
 O065:'Las bayas negras aparecen en los pies femeninos.',
 O068:'Las flores son de color crema.',
 O073:'Las flores parecen pompones amarillos.',
 O076:'De los nudos nacen raíces aéreas.',
 O081:'La espiga amarilla destaca sobre el fondo rojo.',
 O084:'Al anochecer se elevan las hojas.',
 O088:'Una franja verde lima recorre el centro de la hoja.',
 O091:'Las cañas toman tonos amarillentos.',
 O093:'La corola violeta se abre por encima de las hojas.',
 O095:'El reverso de la hoja es morado.',
 O096:'Busca los grupos de esporas en el reverso de las frondas.',
 O098:'El centro amarillo contrasta con los pétalos blancos.',
 O099:'Los pétalos amarillos y moteados parecen pequeñas faldas.',
 O100:'Las flores lilas nacen de los nudos de las cañas.',
 O101:'Un anillo de filamentos rodea el centro de la flor.',
 X023:'La flor tiene forma de estrella amarilla.',
 X025:'Las flores rojas se abren en cuatro lóbulos.',
 X028:'Las flores color coral cuelgan como campanas.',
 X031:'Las flores tienen radios de color rosa brillante.',
 X032:'En la unión de la hoja con el tallo nace una flor fucsia.',
 X033:'La flor parece una copa de colores vivos.',
 X034:'La vara lleva flores amarillas.',
 X040:'La vara floral se arquea al crecer.',
 X048:'Las flores tubulares se ensanchan en la base.',
 X056:'La flor blanca sale de la fisura central.',
 X062:'La forma habitual tiene cinco costillas.',
 X069:'La flor parece una copa roja.',
 X073:'Las flores amarillas nacen en la cima.',
 X074:'La flor amarilla contrasta con el cuerpo oscuro.',
 X079:'Las flores blancas aparecen a los lados de las columnas.',
 X081:'El fruto redondo toma un tono amarillo verdoso.',
 X087:'Los frutos se forman arriba, en el borde de la penca.',
 X089:'Las flores salen inclinadas desde la punta.',
 X091:'Entre las ramas maduran bayas blancas.',
 X093:'El fruto tiene escamas de color rosado.',
 X095:'Las flores azules salen de una espiga rosada.',
 X096:'Al florecer, las hojas se tiñen de rojo alrededor del tubo violeta.'
}

export function propagacion(f){
 const {metodo,multiplicar,uso}=fichas.get(f.clave)
 const etiquetas=comercial(f).rasgos.map(id=>rasgos[id].nombre)
 const propiedades=[f.adulta,pistas[f.clave]].filter(Boolean).join(' ')
 return {plantar:plantar(f),multiplicar,metodo,uso,propiedades,etiquetas}
}
