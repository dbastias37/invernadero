# Segunda Hoja · Estudio de Invernadero

Banco de revisión de María Paz y Diego. En el archivo del juego usa **B** desde el recorrido, o el botón **Banco botánico**. **Esc** cierra el panel y reanuda el local. El visor también funciona como documento independiente.

## 303 fichas de cultivo

El buscador reúne 296 fichas. Pulsa **7 iniciales** para visitar la primera colección, con sus macetas, síntomas y gestos. **Catálogo** permite regresar. El banco se carga al abrirlo. Los ensayos y las muestras guardadas no modifican existencias, pedidos ni cultivos de la partida.

| Colección incorporada | Códigos | Qué comprobar |
| --- | --- | --- |
| Árboles y arbustos frutales | F071–F090 | Examinar la semilla, el carozo o la nuez por separado del plantín de vivero. |
| Jardín y trepadoras | O024–O043 | Girar la planta para ver brotes, pedúnculos e inserción de las hojas. |
| Bulbos y flora de Chile | O044–O063 | Alternar el suelo y acercarse al arranque de las raíces. |
| Plantas de interior | O076–O095 | Comparar la posición de las hojas nuevas y la forma de las maduras. |
| Crasas y agaves | X022–X041 | Revisar el solapamiento de hojas y la salida de hijuelos. En X033, partir de la semilla. |
| Frutales y melisa | F060 y F091–F100 | Comparar las semillas y las unidades de vivero. |
| Flora nativa | O064–O075 | Examinar hojas de quillay, palma chilena y chagual. |
| Helechos, orquídeas y pasiflora | O096–O101 | En los helechos se distinguen frondas y soros. En O101 seguir la corona floral y la aparición de los frutos. |
| Suculentas y colgantes | X042–X054 | Seguir la inserción de las hojas en roseta o a lo largo de las guías. |
| Piedras vivas, bromelias y carnívoras | X055–X060 y X094–X100 | Comparar fisuras, trampas y raíces aéreas. |
| Cactus columnares y epífitos | X081–X093 | Ver las aréolas, el inicio por esqueje o plantín y la vista de semilla. |
| Hortalizas de hoja | F101 y F102 | Acelga y mizuna conservan sus rasgos propios. F003 y F005 siguen apuntando a betarraga y nabo. |

En **Ciclo completo**, arrastra el control de edad. **Ver raíz** acerca el órgano subterráneo. **Sin suelo** permite inspeccionar su unión con el tallo. Para comparar las bases redondeadas del cebollín y el puerro busca F010 y F018. Cambia la variante y vuelve al inicio. En **Sobres y etiquetas**, revisa ambos diseños, el dorso y el perfil. Los sobres son de papel con volumen, sellos y pliegues. Las unidades de vivero llevan marbete.

La edad está comprimida y las medidas son aproximaciones para modelado. Cada ficha parte del material de propagación que se representa en el juego. Las vistas de semillas de frutales sirven para inspección y no sustituyen el plantín en la animación. En **Referencias y escala** se pueden consultar las fuentes de cada ficha.

## Pruebas reproducibles

Con las dependencias instaladas y Chromium de Playwright disponible, ejecutar desde la raíz. Si se usa un ejecutable local, indicar su ruta en las variables de entorno BROWSER y CHROMIUM.

```sh
npm run build
node build.js --test
node --test tests/core.test.js tests/estudio/*.test.js tests/manos/*.test.js
node tests/estudio/bancoJuego.js
node tests/estudio/verificar.js
node tests/estudio/doscientas.js
node tests/estudio/cierre.js
node --test tests/vivero/*.test.js
node tests/vivero/recorrido.js
node tests/estudio/vitrina.js
```

La prueba de integración entra desde el local, cambia de colección, vuelve al recorrido y abre el mesón. La [medición geométrica](../../tests/estudio/doscientas/geometria.json) recorre dos lotes de cien especies en doce edades, dos variantes y tres niveles de detalle. Comprueba que las uniones registradas caigan sobre los segmentos dibujados. La inspección artística de las siluetas y el comportamiento en cada GPU se revisan por separado. La prueba de vitrina recorre 1.184 combinaciones de diseño y variante en las 296 fichas.

![Echeveria en Pliegue](../../assets/estudio/capturas/roseta.jpg)

La [prueba de cierre](../../tests/estudio/cierre/geometria.json) cubre 70 fichas, dos variantes, tres niveles de detalle y doce edades. La prueba de vivero recorre todas las presentaciones comerciales y verifica las dos rutas de venta en memoria. En navegador comprueba pasiflora y lechuga.

El archivo del juego comparte las ilustraciones entre el banco y la tienda. Para regenerar los impresos desde las mallas, con ImageMagick disponible, ejecuta `node scripts/estampar.js`. Admite una o varias claves. La opción de entorno `IMPRENTA_HD=1` prepara arte de 448 px para revisión en lugar de los 368 px de la edición jugable.

## Abrir el estudio

Con Node 22.12 o posterior y las dependencias de la raíz instaladas, ejecutar desde la raíz del repositorio.

```sh
node src/estudio/build.js
```

Abrir `assets/estudio/Segunda_Hoja_303.html` en Chrome o Edge con WebGL 2. El archivo incluye Three, las texturas y las fotos. Funciona desde el disco y se puede copiar solo. El compilado es un producto local que Git ignora. En una copia nueva instalar primero con `npm ci` o `npm ci --offline` si existe la caché. Se verificó con Node 24.24.0.

Para ir directo a una pieza, añadir su SKU a la dirección local al abrir el archivo, por ejemplo `Segunda_Hoja_303.html#macetero.basalto.1000ml`, `Segunda_Hoja_303.html#grano.echeveria_elegans` o `Segunda_Hoja_303.html#planta.solanum_tuberosum_tps`. También se aceptan los alias comerciales del manifiesto.

## Recorrido de cinco minutos por las siete iniciales

Abre **7 iniciales** para seguir las instrucciones de esta sección. Los recuentos de objetos del manifiesto 02B corresponden a esa colección original.

1. Seleccionar **Tomate cherry** y tocar **Semilla**. Acercarse con la rueda. Arrastrar con el botón izquierdo para girar, con el derecho para desplazar. La regla cambia en milímetros, centímetros o metros. El aumento es el zoom respecto del encuadre inicial de la cámara. La escala física del modelo permanece fija.
2. Avanzar despacio por la fisura y la radícula. En **Vistas por etapa**, abrir una miniatura inferior o cenital. En **Papa TPS**, activar **Ver raíces** al madurar y avanzar a **Final** para levantar los tubérculos. Las poses de referencia solo mueven la presentación.
3. Con **Tomate cherry**, abrir **Sanidad**, elegir pulgón y girar la hoja. Pasar a **Recuperación**, pulsar **Ver en la planta** y **Fijar muestra**. Probar **Cepellón**, cambiar de macetero y mover el control de etapa. Después de **Otro ejemplar**, pulsar **Recuperar** para volver a la identidad fijada, su soporte y sus marcas. La muestra permanece en memoria hasta cerrar o recargar esta página.
4. Abrir **Catálogo** y buscar Basalto. La foto de referencia queda al lado del volumen vacío. Separar el plato y pulsar la flecha inferior para revisar el drenaje. En Greda se puede apilar otra pieza. **Comparar** abre un segundo modelo independiente. **Tomar foto** exporta la cámara principal a PNG y **Guardar foto** permite descargar la imagen de la ficha.
5. En **Gestos**, probar la pinza desde la palma, el cepellón y el riego. Seleccionar mano pequeña o grande, interrumpir durante el chorro y repetir con **Ensayar rechazo de A**. Las imágenes de **Contactos** abren el clip y su pose. La selección de planta se aplica al grano, sobre, hoja y ejemplar que acompaña los gestos. La cosecha de referencia utiliza un tubérculo.

## Colección y revisión

| Entrega | Contenido |
| --- | --- |
| [Manifiesto](../../assets/estudio/Manifiesto_02B.json) | 208 filas con medidas propuestas, materiales, estados, anclajes, procedencia y presupuesto. 197 con medición de malla y 11 de la colección futura del capítulo 17 sin malla. |
| [Pendientes por SKU](PENDIENTES.md) | Todas las piezas permanecen abiertas para aprobación. Incluye alias de 02A, faltantes y advertencias de ajuste. |
| [Fichas y fuentes](FICHAS.md) | Lechuga de hoja, tagete francés, papa TPS, tomate cherry compacto, Echeveria elegans y lavanda inglesa. |
| [Fotos del motor](../../assets/estudio/fotos.json) | 197 WebP de 272 × 272 indexados por SKU. Según la familia se muestra presentación en uso, objeto desplegado o pieza individual. |
| [Vistas por etapa](../../assets/estudio/vueltas.json) | 324 vistas. Nueve poses por especie con cuatro costados, cenital e inferior. |
| [Sanidad](../../assets/estudio/sanidad.json) | 162 muestras, nueve causas y tres grados por especie. Incluye ensayos adicionales de material marcados como tales en Echeveria. |
| [Presentaciones y contactos](../../assets/estudio/combinaciones.json) | 102 combinaciones de venta viva con 17 recipientes o fundas y 102 muestras de 17 gestos en dos tallas y tres momentos. |

Las miniaturas se recorren dentro del HTML y abren la malla correspondiente. Las combinaciones visuales permiten comprobar relaciones de tamaño. La compatibilidad de cultivo y la disponibilidad comercial corresponden a C y A respectivamente.

![Semilla de tomate](../../assets/estudio/capturas/tegumento.jpg)

[Envés](../../assets/estudio/capturas/enves.jpg) · [Raíces y estolones](../../assets/estudio/capturas/estolones.jpg) · [Cepellón](../../assets/estudio/capturas/cepellon.jpg) · [Drenaje](../../assets/estudio/capturas/drenaje.jpg) · [Comparador](../../assets/estudio/capturas/comparacion.jpg) · [Noche](../../assets/estudio/capturas/noche.jpg) · [Local T1](../../assets/estudio/capturas/local.jpg) · [Catálogo](../../assets/estudio/capturas/catalogo.jpg) · [Móvil simulado](../../assets/estudio/capturas/movil.jpg) · [Carga a 1080p](../../assets/estudio/capturas/carga-1080p.jpg)

## Uso del puerto de arte

```js
import * as THREE from 'three'
import {crearEstudio} from './src/estudio/index.js'

const arte = crearEstudio({THREE})
const datos = {
  sku: 'planta.solanum_lycopersicum_cherry', id: 'planta-007',
  semillaVisual: 74129, contexto: 'libro', fase: 'fruto verde',
  progreso01: 0.63, maceta: 'macetero.patio.20000ml',
  organos: [{id:'h0', torsion:0.38}],
  sintomas: [{tipo:'pulgon', organo:'h0', severidad01:0.45, semilla:19}]
}
const vista = await arte.instanciar(datos)
escena.add(vista.raiz)
await vista.actualizar({...datos, maceta:'macetero.patio.35000ml'}, 1/60)
console.log(vista.medir(), vista.raiz.userData.organos)
vista.destruir()
```

Usar una ficha completa en cada actualización. Los campos omitidos conservan los valores iniciales de la instancia. La raíz, SKU, ID y semilla visual se mantienen fijos. El cambio de pose reconstruye la geometría bajo la misma raíz. Una actualización equivalente solo anima el detalle activo. Los objetos que necesitan recursos de T1 pueden actualizar de forma asíncrona. Esperar la promesa antes de medir o fotografiar. Las respuestas obsoletas se descartan y `destruir` es idempotente.

- Metros, Y arriba, +X al fondo y +Z a la derecha desde la calle. El cuello de la planta es el origen. Las piezas de apoyo se posicionan por debajo de ese plano. A es responsable de aplicar las coordenadas del soporte a la raíz. El doble del local es contextual y adapta la escala del entorno para conservar el encuadre.
- `fase` y `progreso01` admiten las denominaciones de C. `pose` de 0 a 8 tiene prioridad solo cuando se ensaya una pose. `lod` toma 0 para macro, 1 para mesa o 2 para estante. Las plantas simplifican el limbo, flores y ramificación fina. Algunos objetos mantienen la misma geometría en varios niveles.
- `maceta`, `cepellon`, `corte`, `aislarOrgano`, `girar`, `giroHoja`, `tutor`, `extraida` y `aporca` son campos visuales opcionales. El corte del suelo y el aislamiento del limbo requieren contexto de estudio o libro. Para recipientes y envases se admiten según la pieza `variante`, `separar`, `plato`, `apilar`, `abertura`, `lleno`, `llenado01`, `humedad01`, `intensidad` y `paso`. En los cajones la instancia recibe filas y columnas.
- Se aceptan síntomas explícitos y zonas como brote, haz, envés, raíz, hoja vieja o nueva. Para conservar exactamente la marca en el tiempo, C debe enviar el ID del órgano, por ejemplo `h0`, y su semilla. Se propone proyectar `cicatrices` con esos mismos campos y severidad, o usar `activo:false`. Si desaparece el dato, la vista retira la marca. No se deduce un contagio de la especie ni del nivel de salud. Los insectos con patas y las hebras se examinan en macro.
- `gestos.js` expone `clips`, `montarClip` y `secuencia`. Cada gesto de operación detiene la pose en el primer contacto y llama una vez a `entrada.confirmar(comando)`. La demo usa una respuesta local. En campaña, la entrada proporcionará el comando válido y lo enviará a A con un opId reservado. Girar la hoja es solo inspección. Cancelar corta el flujo y conserva el recibo. Los consumos parciales y el estado posterior a cada recibo deben proceder de A y C.

## Procedencia y límites

Se consultaron [el contrato](../../prompts/00_Contrato.md), [los casos](../../prompts/casos.json), [el diseño](../../Invernadero_Diseno_y_Desarrollo.md), [la procedencia de T1](../../ORIGEN.md) y [sus capturas](../../capturas). El estudio de personajes, selector de compras, poses, render y compilación de mallas de Q-Express se examinaron en modo lectura en la revisión [eae83e8](https://github.com/dbastias37/q-express/tree/eae83e8e8151b4e5b3261be614f35866dfe047c9).

Las manos utilizan el molde articulado y las poses de `src/qx/`. Quince filas se apoyan en catorce objetos de `src/objects.js`, entre ellos mesón, repisa, mostrador, regadera, pala, martillo, balde y aspersor. Cada uno se identifica con `t1` en el manifiesto. Los recipientes, las plantas y los envases específicos se modelaron para el estudio. Las impresiones de Rama y Clavo y Miga de Monte son dibujos propios en Canvas sobre piezas con volumen. Los archivos botánicos usan mallas indexadas con normales y color por vértice. Las fotografías se generan en Three desde las vistas. Las fuentes externas son referencias de consulta.

Quedan por contrastar los relieves del tegumento y el tamaño de semilla con muestras calibradas, los encajes de campaña, la colisión de herramientas y el contacto de cada dedo fuera de la pinza. Las medidas de Cacao, los interiores elegidos para las fundas y las maquetas de ampliación son propuestas. La regadera de T1 conserva su roseta integrada, con una segunda pieza inspeccionable por separado. Algunos productos tienen foto de artículo sin escenificación adicional. La revisión visual no certifica un producto comercial ni una identificación botánica. La demo carece de compras, simulación, guardado de campaña y menús de juego.

## Reproducir las pruebas

Instalar el navegador de Playwright si falta con `npx playwright install chromium`, o apuntar la variable `CHROMIUM` a un ejecutable compatible ya disponible. Con las dependencias y el navegador disponibles, la compilación y las pruebas funcionan sin red.

```sh
node src/estudio/build.js
node --test tests/estudio/*.test.js tests/core.test.js
node tests/estudio/portatil.js
node src/estudio/build.js --test
node tests/estudio/webgl.js
```

Para regenerar el banco de imágenes después de cambiar una malla, ejecutar en este orden y repetir la compilación y las pruebas anteriores.

```sh
node tests/estudio/laminas.js
node tests/estudio/combinaciones.js
node tests/estudio/inventario.js
```

La ejecución de Node cubrió 17 pruebas propias y 7 de T1. El ensayo del HTML final abrió una funda por su SKU comercial con la red desconectada, contó todas las tarjetas, descargó un PNG y probó la pinza con lavanda y mano grande. Las dos yemas de referencia quedan a menos de 0,2 mm de los objetivos definidos para los seis granos. Se muestrearon 81 poses por talla sobre el alvéolo. La distancia vertical mínima observada entre los vértices del guante de la mano dominante y el plano del borde fue de 17,7 mm dentro de la huella de la celda.

[Resultados WebGL y tiempos sin procesar](../../tests/estudio/resultados.json). Se cargaron y liberaron 197 referencias y se hicieron 18 recambios renderizados. Con el escenario de T1 en memoria se conservaron 18 geometrías y 4 texturas, igual que al inicio del recambio. Las cifras del panel son estimaciones de los buffers y texturas de la pieza, sin contar el coste del entorno, el controlador, los mapas de sombras o las pasadas adicionales.

La prueba independiente de ocupación muestra 200 ejemplares distintos a 1920 × 1080, nivel de estante, con 549.250 triángulos y 200 llamadas. Se descartaron cuatro cuadros de calentamiento y se midieron 30 con lectura sincronizada de un píxel. En la última ejecución de SwiftShader, la mediana fue de 357,7 ms y el percentil 95 de 671,8 ms por cuadro. Una pasada anterior dio 418,9 ms en el percentil 95. Se liberaron todas las geometrías y texturas de esa escena. La prueba de software no alcanzó 60 FPS. Falta repetir la medición con una GPU física y evaluar el coste de una tienda equipada.
