# Segunda Hoja · De la compra al primer cobro

Logística 02A de Invernadero, de María Paz y Diego. La rama `tramo/02a-logistica` parte de `e9cd4d04853fdbd521a316201f45347113e7e000`, igual que 02B y 02C. El escenario T1 sigue siendo independiente.

## Probar en local

Descargar [SegundaHoja.html](../../tests/logistica/SegundaHoja.html) y abrir el archivo en Chromium. Pulsar **Ejecutar recorrido**. La demo automática usa IndexedDB y un doble de cultivo. Permite descargar ocho partidas JSON, incluidas las del corte de cinta, el cepellón en la mano y la despedida. Cada ejecución tiene su propia base temporal y la elimina al terminar. Conservar el JSON para continuar desde un hito.

Desde la raíz, con Node 24 y las dependencias del proyecto instaladas, ejecutar sin red los siguientes comandos.

```sh
node --test tests/logistica/*.test.js
node tests/logistica/demo.js
node tests/logistica/indexeddb.js
npm test
```

El primer comando ejecuta las 30 pruebas de 02A. El segundo usa esbuild 0.25.4, imprime los movimientos y genera el HTML, ocho instantáneas e `informe.json` en `tests/logistica/.local/`. Con `--portatil` también actualiza la copia HTML incluida en la rama. El tercero requiere Chromium de Playwright o la variable `BROWSER` con la ruta del ejecutable. Prueba el recorrido sin red, dos conexiones, reapertura y recuperación de una copia dañada. El último ejecuta las 7 pruebas compartidas de T1. El patrón original de npm abarca solo el primer nivel de tests.

| Archivo JSON | Revisión | Qué se puede comprobar |
| --- | ---: | --- |
| cinta | 5 | La cinta ya se cortó. Sigue la primera solapa exterior |
| siembra | 21 | Una lechuga, seis sobres y 19 semillas de lechuga restantes |
| primera_union | 29 | Primera unión gastada. El próximo índice es 1 |
| inversion | 37 | Saldo de $11.538.860 y planta en cajón |
| cepellon | 41 | El ID de la planta está en la mano derecha con 150 mL de medio |
| apertura | 57 | Una oferta disponible en vitrina |
| despedida | 61 | Pago registrado. Solo falta despedir a Paula |
| egreso | 62 | Venta terminada y una salida del inventario |

## Resultados económicos

El vector [casos.json](../../prompts/casos.json) se ejecuta con los tres comandos literales. La prueba prepara una bandeja húmeda y sitúa el reloj en el instante de entrega antes del segundo comando, según las precondiciones del caso. La compra de un sobre y sus 100 reintentos producen un asiento y $11.998.010. Repetir la siembra deja 19 semillas. El doble se detiene en `lista_para_cajon` a los 150 s de desarrollo tras 360 s de espera.

| Movimiento de la demo | Entrada CLP | Salida CLP | Saldo CLP |
| --- | ---: | ---: | ---: |
| Ahorro inicial | 12.000.000 | 0 | 12.000.000 |
| Mesón, mezcla de almácigo y bandeja | 0 | 181.480 | 11.818.520 |
| Repisa | 0 | 44.990 | 11.773.530 |
| Cajón 3×2 con martillo, insertos y mezcla mineral | 0 | 148.700 | 11.624.830 |
| Restauración y seis maceteros | 0 | 85.970 | 11.538.860 |
| Lechuga en macetero de 1 L | 2.190 | 0 | **11.541.050** |

La maceta cuesta $1.000. La semilla es gratuita. El almácigo de 50 mL cuesta $50. Los otros 950 mL cuestan $237 entre extracción del cajón y relleno. El costo directo es $1.287 y el margen $903. La exposición es de 24 segundos de atención. Quedan 3.485 mL en la regadera, 9.950 mL de almácigo, 79.150 mL de mezcla base en sacos, 0 mL de mineral en sacos y 12 clavos. Se retiraron 100 mL de la primera celda del cajón.

`compararProduccion(especie)` reproduce el escenario de reposición del capítulo 16 con germinación media del 88 % y $150 estimados de consumibles. Para lechuga estima $1.557 de costo y $633 de margen. El libro de caja registra los gastos efectivamente realizados. Los costos parciales se redondean a CLP y el último consumo absorbe el remanente.

| Kit | Martillo propio o en camino | Comprar martillo | Tablones / uniones | Clavos usados / libres | Sacos de 40 L | Litros útiles / libres |
| --- | ---: | ---: | --- | --- | ---: | --- |
| 2×2 | $87.250 | $96.240 | 16 / 8 | 72 / 28 | 5 | 160 / 40 |
| 3×5 | $243.040 | $252.030 | 32 / 16 | 136 / 14 | 16 | 600 / 40 |
| 4×4 | $255.730 | $264.720 | 32 / 16 | 136 / 14 | 17 | 640 / 40 |

## Integración

```js
import {crearLogistica, crearIndexedDB, catalogo, balance} from './src/logistica/index.js'

const almacenamiento = crearIndexedDB({partida:'principal'})
const juego = crearLogistica({almacenamiento, reducirCultivo})
await juego.listo
const dejar = juego.suscribir((estado, eventos) => actualizarVista(estado, eventos))
const {revision, sede} = juego.leer()
const comando = {
  version:1, opId:'primera-compra', revision, sede, actor:'local', tipo:'comprar',
  payload:{renglones:[{sku:'mueble.meson', cantidad:1}]}
}
if (juego.validar(comando).ok) await juego.enviar(comando)
// Al desmontar la vista
dejar()
await almacenamiento.cerrar()
```

`leer()` devuelve una instantánea congelada. Usar `await juego.listo` antes de la primera lectura persistente. Las consultas `validar`, `cotizar`, `inventario(sede)`, `pendientes()` y `disponibles(perfil)` no confirman cambios. `validar` ejecuta la simulación sobre una copia. Las animaciones deben escuchar la confirmación posterior. La partida, el libro y los recibos se escriben juntos antes de notificar. El mismo opId confirmado devuelve el recibo original. Una acción rechazada deja la revisión intacta y puede corregirse. Otra conexión con una revisión obsoleta recibe REVISION y actualiza su copia. No usar un nuevo opId para reintentar la misma confirmación incierta.

El diario se consulta por `estado.logistica.diario` y cada operación enlaza por opId a `recibos[opId].eventos`. El detalle de caja está en `caja`, los costos y los tiempos de venta en `balance(estado)`. El saldo utilizable resta fondos reservados y anticipos reembolsables. `planificar` cambia las sugerencias. La distribución inicial de $1.500.000 y $10.500.000 permite gastar todo el efectivo propio.

### Comandos y datos del recorrido

| Comando | Datos principales y regla |
| --- | --- |
| cotizar, reservar_fondos | renglones con sku y cantidad. Solo la reserva aparta fondos |
| confirmar, cancelar_compra | reserva de fondos. Confirmar descuenta el importe completo una vez |
| comprar, despachar | Compra directa con despacho automático o despachar en false para separar ambos pasos. Despachar recibe pedido |
| recibir | pedido y destino opcional. El mesón se instala en el piso. Un bulto sin espacio queda en el umbral y el siguiente en cola. Reintentar la cola con otra operación al liberar el punto |
| resolver_llamada, notificar_cata | Al reservar o comprar el segundo artículo se conserva la llamada. Ambas acciones resuelven el mismo envío local regalo-cata |
| abrir_paquete | id, paso de gestosCaja o saltar. Cata requiere mesón y manos libres. Las demás cajas se abren en un contacto |
| devolver | id del bulto de bodega intacto. Reembolsa el importe pagado |
| mover, almacenar, dividir | id, destino y cantidad para separar parte de un lote. El nuevo objeto conserva el lote y la fracción del costo |
| iniciar_gesto, cancelar_gesto, contacto | Iniciar con id retiene el apoyo. Cancelar con gesto igual al opId inicial. Contacto agrega accion y payload. El gesto sigue pendiente si el contacto falla |
| llenar | id y cantidad. Llena la regadera desde la llave o deposita un disco o mezcla en destino |
| armar | inicio y fin inclusivos con columna y fila. Después del pago, recibir y abrir el kit. Continuar con id de cajón y paso esperado. completar agrupa los pasos restantes |
| restaurar, cartel | labor y milesimas acumuladas por superficie. Desde 980 completa. El cartel acepta estado abierto, cerrado o retiros |
| exhibir, pesar | id y etiqueta de destino de la planta, precioCLP opcional o retirar en true. La cosecha exige primera venta, módulo lavable, balanza y peso del lote |
| encargar, reservar | Cliente y especie, cantidad, precioUnitarioCLP, anticipoCLP y apertura para el encargo. Reservar con cliente e id o ids, encargo y perfil opcionales |
| retirar, vender, despedir | reserva y cliente. El retiro mantiene el espacio de devolución. El pago liquida el anticipo, registra el egreso y deja pendiente la despedida |
| cancelar_reserva, cancelar_encargo | reserva y cliente, o encargo pendiente. El brote confirmado retira la oferta y devuelve el anticipo |
| habilitar_riego, arrendar, cambiar_sede | Para arrendar se necesitan tres días con margen positivo, riego y $2.500.000. Elegir sede la-placita o pasaje-claro. El viaje cierra y protege el origen |
| enviar_traslado, recibir_traslado | id del conjunto y sede receptora. Tras viajar, recibir con envio y destino. El contenido en tránsito queda bloqueado en ambas sedes |

El contrato de ubicación usa `{sede,soporte,columna?,fila?,nivel?,xMm?,zMm?,giroGrados?}`. En piso se indica la esquina mínima de la huella. Las baldas usan coordenadas locales desde el centro y nivel desde cero. Sin coordenadas se busca un espacio libre en ese nivel. El árbol enlaza IDs de soportes, con raíces especiales como piso, umbral, mano.derecha, mano.izquierda, bolsillo, encargo, envio y salida. La ubicación de la planta en su ficha refleja la relación inmediata con el recipiente. Los objetos vendidos permanecen en el historial fuera del stock disponible.

`trazar(inicio,fin)` y `cotizarKit(columnas,filas,{martillo,insertos,optimizar,profundas})` permiten medir sin pagar. Las celdas parten de X 8,40 m y Z 0. El lado corto admite 2–4 y el largo 2–8. El modo de insertos usa 3 columnas por 2 filas. Las profundas se indican por índices desde cero, fila a fila. El pedido calcula por sí mismo la disponibilidad de martillo. Las ampliaciones se compran por SKU en orden y se instalan al recibir. La sede actualiza los límites métricos y publica obra_instalada para la escena.

### Propuesta de campos para 02B y 02C

- B puede buscar `catalogo[sku].skuVisual` y leer variante, medidas en orden X, Z, altura, manos e ID de objeto. La ficha comercial se mantiene separada de la receta. La marca visual de Cata se identifica por `paquete.cata`.
- C recibe `estado.cultivo.plantas[id]`, `estado.logistica.objetos[id]`, `lotes`, `sedes` y `estado.reloj`. Las celdas se indexan por la cadena columna,fila. El reductor síncrono devuelve cultivo completo, consumos, traslados y eventos. Una semilla se descuenta por ID físico o lote sin ambigüedad. Siembra y trasplante conservan el ID. Los movimientos de C incluyen origen y destino. La siembra permite origen nulo.
- En avanzar y reanudar, C devuelve `reloj:{cultivoSeg,utcMs}` con la marca ya calculada. C puede proponer `aguaPorCelda` con destino y aguaMl final, y drenajeMl al regar. El volumen aumentado debe proceder de los consumos de agua. Para cosecha, enviar `cosechas:[{id,origen,gramos,apta,destino}]` y, si corresponde, plantaAgotada. El tiempo solar de ensayo queda fuera de este puerto.
- C señala arraigada, aptaVenta, broteConfirmado, cuarentena, tratada y aptaAlimento en la ficha. Los eventos floracion y aislamiento registran hitos. El filtro de clientes admite presupuestoCLP, especie, presentación por SKU en presentacion, saludMinima y hogar con luz, riego y espacioMm. Las reservas espontáneas vencen por defecto a los 120 segundos de atención. Los encargos conservan su apertura. Las ausencias y los locales cerrados conservan los plazos.
- `crearMemoria()` es el adaptador predeterminado. IndexedDB usa `invernadero.segunda-hoja.logistica.<partida>`, versión física 2 y esquema de partida 1. Se conserva el estado anterior, se puede consultar con respaldo y se recupera si el activo resulta ilegible. `migrar` admite un formato 0 mínimo con saldo neto, revisión y reloj. Se rechazan versiones futuras. Para continuar un JSON en memoria, usar `crearLogistica({estadoInicial:importar(texto),reducirCultivo})`. Si existe un guardado en el adaptador elegido tiene prioridad.

## Archivos, procedencia y pendientes

- [index.js](index.js) y [base.js](base.js) implementan el puerto, las revisiones y el diario. [persistencia.js](persistencia.js) contiene los dos adaptadores y la migración.
- [catalogo.js](catalogo.js), [compras.js](compras.js) y [stock.js](stock.js) cubren 85 fichas, lotes, paquetes y ubicaciones. [espacio.js](espacio.js) lee el nivel métrico y reutiliza rect, overlap y touches de T1. [obra.js](obra.js) maneja kits y ampliaciones.
- [cultivo.js](cultivo.js) valida las propuestas biológicas. [ventas.js](ventas.js) y [sedes.js](sedes.js) resuelven el comercio y los traslados.
- [Pruebas, simulador y demo](../../tests/logistica/) contienen el único doble de C. Los casos de seis unidades por encargo, expansión, cosecha y traslado usan instantáneas de etapa para aislar requisitos. El recorrido principal compra los materiales y llega al pago mediante comandos.
- Fuentes de diseño en [contrato](../../prompts/00_Contrato.md), [diseño](../../Invernadero_Diseno_y_Desarrollo.md), [nivel](../../Invernadero_Nivel.json), [interacción](../interact.js) y [superficies](../objects.js). Consulta de solo lectura de [Q-Express en eae83e8](https://github.com/dbastias37/q-express/tree/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js) en accion, jornada, compra05, bolsillo06, meson14 y escritorio. Se tomaron como referencia las reglas de recepción, manos, presentación y separación entre escritorio y partida.
- Falta conectar el reductor real de 02C, los modelos de 02B y el recorrido 3D. A registra el avance de restauración en milésimas. La escena debe medir la cobertura, resolver el alcance del personaje y aplicar la navegación de la obra. Los precios sin cifra de diseño, los pesos, las dimensiones de embalajes, el tamaño de alvéolo de 50 mL y la extracción adicional de 100 mL son parámetros de prototipo. El catálogo identifica precios y dimensiones provisionales. La distribución física dentro de las cajas es lógica.
- El diario y los recibos se conservan íntegros y se clona el estado por operación. Falta perfilar partidas prolongadas y definir compactación sin perder idempotencia. El ensayo de Chromium cubre dos conexiones concurrentes con revisión optimista, sin bloqueo permanente de pestaña. No se probaron Safari ni equipos móviles físicos.
