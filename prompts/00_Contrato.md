# Segunda Hoja · Acuerdo de integración 02

Diego y María Paz pueden abrir tres sesiones en paralelo. En cada una se pega un solo encargo, 02A, 02B o 02C. Partir del mismo commit de `main` en tres copias de trabajo distintas. Este documento y [los casos de referencia](casos.json) se leen desde el repositorio. Cada sesión entrega su rama con pruebas ejecutables. El recorrido de prueba sigue disponible mientras se desarrolla la campaña.

## Quién decide cada cosa

| Rama | Únicas carpetas de escritura | Autoridad |
| --- | --- | --- |
| `tramo/02a-logistica` | `src/logistica/`, `tests/logistica/` | Libro de caja, precios, catálogo comercial, inventario, ubicaciones, kits, entrega, reservas, ventas, sucursales, guardado atómico y despacho de comandos |
| `tramo/02b-estudio` | `src/estudio/`, `assets/estudio/`, `tests/estudio/` | Mallas, texturas, materiales, poses, animaciones, catálogo visual, visor y banco de revisión de arte |
| `tramo/02c-cultivo` | `src/cultivo/`, `src/interfaz/`, `tests/cultivo/` | Tiempo natural, recetas de cultivo, sanidad, desarrollo, cuidados, navegación y presentación de la tienda y los menús |

Mantener intactos los archivos comunes, `src/game.js`, `src/qx/`, el plano, los archivos de dependencias, la documentación raíz y las otras dos carpetas. Usar la versión instalada de Three y esbuild. Cada rama debe tener una entrada de demostración propia, un comando Node que la compile sin red y su README local con inventario, procedencia, limitaciones y pruebas. Un simulador local de los puertos aún ausentes vive solo en las pruebas o demo de su rama. Si hace falta otro campo, añadir propuesta compatible en el README de esa rama. Evitar dependencias circulares.

## Puertos de versión 1

JavaScript ESM. Cada módulo expone su API desde el `index.js` de la carpeta asignada. Los registros son JSON serializable. Las funciones de dibujo reciben objetos de Three solo al montar una vista. En los ejemplos, `estado` contiene `version`, `revision`, `sede`, `reloj`, `logistica` y `cultivo`. Las colecciones persistentes se indexan por ID estable.

```js
// 02A
const juego = crearLogistica({estadoInicial, almacenamiento, reducirCultivo})
const estado = juego.leer()                  // instantánea de solo lectura
const resultado = await juego.enviar(comando)
const dejar = juego.suscribir((estado, eventos) => {})
// 02B
const arte = crearEstudio({THREE})
const vista = await arte.instanciar({sku, variante, id, semillaVisual})
escena.add(vista.raiz)
vista.actualizar(fichaVisual, deltaVisualSeg)
vista.destruir()
// 02C
const propuesta = reducirCultivo(estado, comando)  // sin E/S, síncrono y determinista
const desmontar = montarInterfaz({contenedor, juego, arte, entrada})
```

- `almacenamiento.cargar()` y `almacenamiento.guardar(estado, revisionEsperada)` son asíncronos. Solo A confirma. `entrada.capturar(modo)` enruta el mouse a `mundo`, `visor` o `menu`. `desmontar()` libera controles y suscripciones.
- Comando `{version:1, opId, revision, sede, actor, tipo, payload}`. Respuesta `{ok, codigo, revision, eventos}`. Evento `{version:1, opId, tipo, sede, datos}`. Un mismo opId devuelve el recibo previo incluso si la revisión cambió. Otra operación con revisión obsoleta recibe `REVISION`. Errores comunes `SIN_STOCK`, `SIN_SALDO`, `SIN_ESPACIO`, `INCOMPATIBLE`, `ETAPA`, `OCUPADO`.
- A valida identidad, disponibilidad, pago y espacio. C propone `{ok,codigo,cultivo,consumos,traslados,eventos}` para comandos de cultivo. Consumo `{id,cantidad,unidad}`. Traslado `{id,origen,destino}`. A valida el conjunto, registra todo en una única transacción o descarta todo. C nunca descuenta stock. B anima la confirmación y puede anticipar un gesto reversible.
- Una ubicación es `{sede,soporte,columna?,fila?,nivel?,xMm?,zMm?,giroGrados?}`. La ubicación canónica pertenece a A. La instantánea proyecta esa misma ubicación en cada ficha. Espacio 3D en metros, Y arriba, +X al fondo, +Z hacia la derecha mirando desde la calle. Dinero CLP entero, tiempo en segundos, UTC en milisegundos, líquidos y sustratos en mL, sólidos en g, unidades discretas en u. No usar hora de ensayo para avanzar nada.
- SKU en minúsculas con puntos. Ejemplos en `casos.json`. Línea y tamaño forman parte del SKU comercial. Variante visual `{acabado, color, estadoEnvase}`. La ficha visual incluye `id, sku, variante, especie, semillaVisual, fase, progreso01, salud, humedad01, sintomas, organos`. Cada síntoma se identifica mediante `{tipo,severidad01,organo,semilla}`. Los objetos inertes omiten campos botánicos. El estado de una planta en venta conserva su ID al cambiar de recipiente.
- Comandos de A `comprar`, `recibir`, `abrir_paquete`, `mover`, `armar`, `reservar`, `exhibir`, `vender`, `cambiar_sede`. Comandos de C a través de A `sembrar`, `regar`, `nutrir`, `tratar`, `trasplantar`, `cosechar`, `avanzar`, `reanudar`. Eventos para las vistas `compra_confirmada`, `entrega_recibida`, `objeto_movido`, `cultivo_actualizado`, `fase_lista`, `riesgo_detectado`, `venta_cobrada`. La interfaz vuelve a leer el estado confirmado tras cada uno. Los sonidos y partículas no generan operaciones.

## Integración posterior

Al reunir las ramas en una copia de prueba, conectar los tres puertos en una única entrada de campaña. Mantener T1 como modo de inspección independiente. Repetir el recorrido del HTML y ejecutar las pruebas de cada rama, incluidas las de `casos.json`. Exigir una compra recibida una vez, una semilla sembrada con un único descuento, un trasplante real, una vista coherente en mano, ficha y estante, una venta que acredita una sola vez y una reanudación sin duplicados. Para integrar, retirar los dobles de prueba de la entrada final y conservarlos en tests. Ninguna rama individual sustituye la escena ni publica en producción por su cuenta.
