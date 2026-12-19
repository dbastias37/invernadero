# Segunda Hoja · Cultivo y campaña

Rama `tramo/02c-cultivo` de Invernadero, de María Paz y Diego. Base de las tres ramas comprobada en [e9cd4d0](https://github.com/dbastias37/invernadero/commit/e9cd4d04853fdbd521a316201f45347113e7e000). La entrada del recorrido T1 se mantiene independiente.

[![Fachada de Segunda Hoja](../../tests/cultivo/capturas/fachada-1366.jpg)](../../tests/cultivo/capturas/fachada-1920.jpg)

## Jugar y comprobar

Desde la raíz, usa Node 22.12 o posterior. Si ya están instaladas las dependencias del proyecto, empieza en la segunda línea. La primera requiere caché de npm o conexión solo para instalar. La compilación es local.

```sh
npm ci
node tests/cultivo/compilar.js
node --test tests/*.test.js tests/cultivo/*.test.js
BROWSER=/ruta/al/chromium node tests/cultivo/navegador.js
```

En Windows, con el Chromium de Playwright instalado, basta `node tests/cultivo/navegador.js`. Con otro ejecutable, en PowerShell define antes `$env:BROWSER = "C:\ruta\chrome.exe"`. Para instalar el navegador de pruebas una vez, `npx playwright install chromium`. La campaña se compila en `tests/cultivo/dist/Segunda_Hoja_02C.html`. Ábrela con doble clic en un navegador de escritorio con WebGL 2. El HTML contiene Three, su licencia, la escena y los estilos. Se puede jugar sin red. Los enlaces botánicos del libro requieren conexión para consultarlos. Conserva el mismo navegador y ruta de archivo para continuar. La persistencia de los archivos locales depende del navegador.

1. Elige **Nueva partida**, arma tu personaje y cierra el correo. Arrastra en la escena para mirar. Camina con WASD. E actúa sobre lo que estás mirando. N abre el notebook, P abre las plantas, H el cuaderno. Esc vuelve un nivel y, desde el mundo, pausa. Cambia teclas, audio, escala y contraste en Preferencias.
2. En **Rama y Clavo** prueba una variante y mira la base del macetero. Pulsa **Kit inicial**, contesta a Cata y confirma el pago de $181.480. Recibe el pedido, instala el mesón, corta la cinta y saca los sobres.
3. Prepara una celda, llena la regadera, humedece y siembra lechuga. Repite con lavanda en la siguiente. Elige **Preparar el cajón y la tienda**. Recibe el segundo pedido en el notebook. Mientras crecen puedes barrer o revisar el tagete del antiguo local. En **Plantas → Tagete francés** mira el envés, identifica el grupo de pulgones y retíralo.
4. Cuando la lechuga esté lista prepara el cajón, hidrata, extrae y asienta. Repite en maceta o déjala en tierra. Para la papa de producción se necesita un collar de aporca y 24 L extra. Para la lavanda y la echeveria hace falta mezcla mineral. La guía muestra un gesto por vez.
5. Exhibe tu primera planta arraigada, termina las tareas del salón y abre a tu ritmo. Puedes acordar un retiro y cobrarlo al abrir. Cerrar el cartel mantiene el cultivo. **Pausa → Guardar y volver al menú** comienza una ausencia. **Recuperar partida** vuelve al respaldo previo a la última acción manual guardada.

## Balance y fuentes

Las referencias respaldan los rasgos descritos. Los segundos, porcentajes de reserva, índices de nutrientes, profundidad de interacción y precios son magnitudes de juego de los capítulos 06 a 13 y 16, con tolerancias propuestas para probar. No son instrucciones para cultivar en casa. [Casos de partida](../../prompts/casos.json) fija las cinco duraciones de fase y los precios base.

| Especie y referencia hortícola | Rasgo que se conserva | Humedad al germinar → adulta | Luz adulta en mol/m²/día | Profundidad simulada en mm |
| --- | --- | --- | --- | --- |
| [Lechuga de hoja · Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-lettuce-endive-and-radicchio) | Fresco y cortes exteriores | 60–82 → 55–80 % | 12–17 | 0–2 |
| [Tagete francés · Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/marigolds) | Sol y floración | 55–75 → 40–70 % | 14–20 | 2–5 |
| [Papa TPS · Wisconsin](https://potatobreeding.cals.wisc.edu/wp-content/uploads/sites/1430/2025/04/Potato-Breeding-Report-2024.pdf#page=4) y [Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-potatoes) | Semilla botánica, estolones y aporca | 57–78 → 45–75 % | 16–24 | 3–6 |
| [Tomate cherry · Minnesota](https://es.extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes) | Sol y humedad regular | 60–80 → 50–75 % | 20–30 | 4–7 |
| [Echeveria elegans · RHS](https://www.rhs.org.uk/plants/6226/echeveria-elegans/details) y [siembra · Terropia](https://terropia.com/docs/flowers/echeveria) | Roseta carnosa, semilla superficial | 56–73 → 15–35 % | 12–20 | 0 |
| [Lavanda · RHS](https://www.rhs.org.uk/plants/lavender/growing-guide/) | Drenaje y bajo aporte | 52–72 → 20–45 % | 18–25 | 0–3 |

Otras referencias consultadas incluyen [integral diaria de luz · Virginia Tech](https://www.pubs.ext.vt.edu/content/dam/pubs_ext_vt_edu/spes/spes-720/SPES-720.pdf#page=3), [insectos y ácaros · Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants) y [oídio · Minnesota](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-minnesota/yard-and-garden-problems/powdery-mildew-flower-garden). La compatibilidad exacta, las exposiciones, los intervalos de recuperación y las fichas nutritivas son abstracciones internas. Las acciones sanitarias son mecánicas del simulador sin dosificaciones químicas.

| Venta joven | A / B / C / D / E en segundos por tramo | Extraer al terminar C | Elegir destino al terminar D | Venta después de E | CLP | Alternativa en tierra desde la siembra |
| --- | --- | --- | --- | --- | ---: | --- |
| Lechuga | 30 / 30 / 90 / 150 / 60 | 2:30 | 5:00 | 6 min | 2.190 | 9 min, corte y rebrote |
| Tagete | 45 / 60 / 105 / 240 / 90 | 3:30 | 7:30 | 9 min | 3.490 | 12 min botón, 15 flor |
| Papa TPS | 60 / 90 / 150 / 300 / 120 | 5:00 | 10:00 | 12 min | 4.990 | 14 min tuberización, 19 engorde, 24 cosecha final |
| Tomate | 90 / 90 / 180 / 390 / 150 | 6:00 | 12:30 | 15 min | 5.990 | 16 min flor, 20 verde, 24 racimo |
| Echeveria | 120 / 150 / 180 / 450 / 180 | 7:30 | 15:00 | 18 min | 6.990 | 23 min roseta, 30 hijuelo |
| Lavanda | 150 / 180 / 210 / 570 / 210 | 9:00 | 18:30 | 22 min | 7.990 | 25 min ramificación, 30 espiga |

Los límites corresponden a vigor 1, ambiente favorable y gestos inmediatos. El tiempo detenido al terminar C o D se guarda por separado. Los demás gestos se validan al confirmar y no tienen espera artificial. El primer intento válido de cada especie tiene viabilidad garantizada y vigor 1. Temporada usa 88 % de viabilidad, vigor 0,88–1,08 y rasgo desfavorable 8 % entre nacidas. Selección usa 97 %, 1–1,12 y 2 %. La clave del ejemplar procede de la semilla de partida, el lote y el índice confirmado del intento.

## Inventario técnico y puertos

- [index.js](index.js) exporta `reducirCultivo(estado,comando)`, síncrono, determinista y sin acceso a almacenamiento o reloj del equipo. [especies.js](especies.js) construye las fichas de fase independientes. [tiempo.js](tiempo.js) integra la variable más limitante, salud, vigor, lesión, pausas y ausencias. [medio.js](medio.js) conserva agua y tierra. [luz.js](luz.js) reparte el flujo y conserva intervalos de PPFD del último día. [sanidad.js](sanidad.js) genera diagnósticos, síntomas por órgano y exposición desde una instantánea previa.
- [Interfaz](../interfaz/index.js) exporta `montarInterfaz({contenedor,juego,arte,entrada})`. Incluye [estilos](../interfaz/estilo.css), [tienda](../interfaz/tienda.js), [cuaderno](../interfaz/cuaderno.js), [presentación](../interfaz/papel.js) y [visor](../interfaz/visor.js). El montaje devuelve una función de limpieza. Las acciones consumen el puerto de comandos. Ninguna animación aprueba un pago.
- [Entrada de prueba](../../tests/cultivo/demo.js), [doble A](../../tests/cultivo/logistica.js), [doble B](../../tests/cultivo/arte.js) y [compilador](../../tests/cultivo/compilar.js) solo se usan en la demo. Los módulos de producción no importan las pruebas.

### Propuestas compatibles para integrar

1. A inicializa `estado.cultivo = inicio(utcMs)`. El resultado conserva las seis claves del contrato y agrega `reloj` con `seg`, `hora` y `ultimoUTC`. A debe validar las identidades, los consumos, los traslados y el recipiente real, luego confirmar el estado, el reloj y el recibo en la misma transacción. Guardar las ubicaciones proyectadas por A al mover o vender. Para sembrar, `logistica.lotes[id]` contiene especie, línea, cantidad y, opcionalmente, viabilidad y vigor. La clave de celda es `clave(ubicacion)`. El medio preparado pertenece a `cultivo.medios`. El medio a granel se consume una vez. El agua de la llave queda en `cultivo.depositos`. A persiste esa proyección sin aplicar un segundo descuento.
2. `avanzar {segundos,ahoraUTC}` usa tiempo monotónico acumulado por el anfitrión. `reanudar {ahoraUTC}` propone una marca UTC creciente, un resumen y hasta 28.800 s de avance. Una sede ajena y `inactiva:true` tienen protección. La pausa visible congela la sesión. El cielo parte a las 08:00, un día dura 2.880 s y la luz natural va de 06:00 a 21:00. La campaña no enlaza las teclas T/Y. El modo tranquilo conserva el ejemplar en riesgo. Los umbrales de estrés son 25, 55 y 80.
3. `preparar {destino,tipo,especie,insumo,mineral?,disco?,capacidad?}` y `iluminar {id,equipo,nivel,inicio,fin,celdas}` amplían el despacho. Tipos de medio físico `alveolo`, `cajon` y `maceta`. `regar` admite llenar un depósito, vaciar el plato o repartir `ml` entre `destinos[{destino,peso}]`. `trasplantar` admite `extraer`, `cancelar`, `asentar` o `producir`. Sin acción y con destino realiza el traslado en un gesto. Las cosechas quedan en `cultivo.cosechas` con su lote y un evento `cosecha_lista` para A.
4. `tratar` admite un ID o una lista de IDs y una acción específica. Las variables `presionExterior`, `barrera`, `maleza` y `ventilacion` permiten proyectar condiciones de la escena. Un riesgo transmisible retira la etiqueta. A debe reconciliar las reservas y bloquear la entrega. B recibe `fichaVisual(p)`. El visor admite una variante `solo` para colocar follaje en una maceta, una vista `persona` y una `paquete`. Se deben acordar con B los anclajes y nombres finales.
5. La demo usa las extensiones `entrada.vista`, `mirar`, `guardar`, `volver` y `reanudar` para comunicación con la cámara, el reloj y la persistencia. El notebook consume una proyección de catálogo por SKU, lotes, inventario, saldo, pedidos, precios de venta, estado de Cata, tareas y cartel. El doble define las acciones de perfil, respaldo, restauración, apertura, devolución y llamada. Al integrar hace falta adaptar esta proyección y el mapeo de comandos al puerto de A.

## Pruebas y capturas

Node 24.24.0, Three 0.175.0, esbuild 0.25.4, Playwright 1.55.1 y Chromium 133 con SwiftShader en Linux. Pasaron 37 pruebas de esta rama y 7 de T1. El recorrido de navegador fue automatizado y sin red. La comparación de 30 y 60 FPS valida el reloj, sin medir el rendimiento de una GPU de escritorio.

| Prueba | Resultado comprobado |
| --- | --- |
| [Motor](../../tests/cultivo/motor.test.js) | Seis ventas jóvenes, seis alternativas, 360 s de desarrollo en 600 s con limitante 0,6, luz móvil, fase manual, reloj atrás, copia, huso, cierre en mano y protección de sedes |
| Agua y luz | 4.000 − 400 = 3.600 mL, reparto 300 / 100. Un panel de 60 W durante ocho horas a nivel alto entrega 300 µmol/m²/s por celda, 8,64 mol/m² y consume 0,48 kWh en total |
| Sanidad | 12 puntos por lado y 4,2 en diagonal a los 10 min. Sin cadena en el mismo paso. Dos revisiones limpias y cicatriz conservada |
| Ausencia | A 6 min la lechuga espera 210 s y la echeveria lleva 90 s en C. A 72 h se aplica el tope de 8 h sin venta, muerte ni contagio automático |
| [Pruebas de puertos](../../tests/cultivo/puertos.test.js) | Pago doble con un cargo, 100 reintentos de siembra, saldo, seis ventas cobradas, pedidos y retiros conservados, devolución única y cuarentena |
| [Navegador](../../tests/cultivo/navegador.js) | Personaje, comparación, kit, doble clic, regalo, dos siembras, diagnóstico, tecla reasignada, pausa, segunda pestaña y recarga en ambas resoluciones. En 1366 × 768 también se comprueba el primer cobro con ausencias simuladas entre cargas desde Playwright |

| Vista | 1366 × 768 | 1920 × 1080 |
| --- | --- | --- |
| Entrada | [Ver](../../tests/cultivo/capturas/fachada-1366.jpg) | [Ver](../../tests/cultivo/capturas/fachada-1920.jpg) |
| Personaje | [Ver](../../tests/cultivo/capturas/personaje-1366.jpg) | [Ver](../../tests/cultivo/capturas/personaje-1920.jpg) |
| Notebook | [Ver](../../tests/cultivo/capturas/meson-1366.jpg) | [Ver](../../tests/cultivo/capturas/meson-1920.jpg) |
| Rama y Clavo | [Ver](../../tests/cultivo/capturas/tienda-1366.jpg) | [Ver](../../tests/cultivo/capturas/tienda-1920.jpg) |
| Regalo de Cata | [Ver](../../tests/cultivo/capturas/cata-1366.jpg) | [Ver](../../tests/cultivo/capturas/cata-1920.jpg) |
| Semillero | [Ver](../../tests/cultivo/capturas/siembra-1366.jpg) | [Ver](../../tests/cultivo/capturas/siembra-1920.jpg) |
| Diagnóstico | [Ver](../../tests/cultivo/capturas/diagnostico-1366.jpg) | [Ver](../../tests/cultivo/capturas/diagnostico-1920.jpg) |
| Primer cobro | [Ver](../../tests/cultivo/capturas/cobro-1366.jpg) | Recorrido corto |

## Procedencia y límites

El escenario, objetos, luz, colisiones y manos vienen de los módulos de T1 sin modificar. Se consultaron en lectura [Q-Express, revisión eae83e8](https://github.com/dbastias37/q-express/tree/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js) y su índice, en particular `camaraBandas`, `personaje`, `compra05`, `manual`, `pausa`, `escritorio`, `escala-hud` y `ajustes`. Se retomaron el encuadre de estudio, los niveles de cierre, las opciones de lectura y la separación entre borrador y confirmación. La identidad, los textos y el código de campaña son propios. Se conserva [la nota sobre procedencia y distribución](../../ORIGEN.md).

- Aún se usan los dos dobles. A simula el catálogo, el cobro, la recepción, la reserva y el respaldo local con Web Locks cuando está disponible. Su catálogo es de demostración. El local se recupera mediante acciones asistidas. La visita y el retiro se presentan como decisiones de caja, sin cliente autónomo caminando. Una única sede es jugable. Falta la contabilidad, el montaje físico y la persistencia definitiva de A.
- B se sustituye con geometría de T1 y bocetos procedurales. El visor y la foto se renderizan con Three. El gesto de las manos, la apertura, el crecimiento, los encuadres de síntomas y los materiales son provisionales. El audio de interacción es sintético. No hay voces grabadas. La simulación admite muestras de sombra, transmisión y oclusión. La demo usa perfiles de emplazamiento de referencia en vez de medir la cubierta a cada altura de copa.
- Quedan por decidir el coste final de los insumos de prueba, la calibración hortícola de extremos y drenaje, el acceso al historial tras una venta real, la articulación de gestos con B y la evaluación del ritmo con personas externas. Ningún archivo de esta rama cambia la entrada común ni activa un despliegue.
