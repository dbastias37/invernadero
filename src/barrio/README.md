# Segunda Hoja · La gente del barrio

«La última se me murió de cariño. Ahora viajo harto por la pega. ¿Tienes alguna que necesite poco riego?»

Si la visita no trae un nombre, **Pedir detalles** abre una conversación sobre la vida que va a tener esa planta. Se puede ofrecer cualquier especie que cumpla todos los rasgos, con el presupuesto, cantidad y salud adecuados. **Otra pregunta** cambia de tema cuando hay varios requisitos. En los pedidos por nombre se respeta la variedad botánica indicada, con cualquiera de sus presentaciones.

La primera visita de cada jornada pide por nombre y la segunda busca una recomendación. La tercera pide varias macetas desde el nivel 2. El resto combina esas situaciones. El mostrador recibe una persona a la vez. Quien sale al recorrido con una visita activa encuentra al vecino en la caja si el espacio está libre. Los personajes esperan de pie y reaccionan a la cercanía. No hay recorridos por los pasillos. Al volver a pulsar **M** se retoma la misma visita.

## Progresión propuesta

| Nivel | XP desde | Catálogo disponible | Visitas nuevas | Macetas por pedido | Rasgos en consultas |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 · Primera vitrina | 0 | 6 | 3 | 1 | 1 |
| 2 · El pasaje | 50 | 31 | 4 | 1–2 | 1 |
| 3 · La feria | 150 | 91 | 5 | 1–2 | 2 |
| 4 · Plazas y patios | 320 | 188 | 6 | 1–3 | 2 |
| 5 · Jardines de autor | 560 | 261 | 7 | 1–4 | 3 |
| 6 · Coleccionistas | 880 | 303 | 8 | 1–6 | 3 |

Cada venta del mostrador suma 12 XP, más 3 por maceta, 2 por grado de dificultad, 3 por rasgo y 3 por completar un retiro. La venta al mayorista y el cobro de una cosecha dan 6 XP. El proveedor y el notebook habilitan las nuevas compras al alcanzar el umbral. La cantidad de visitas se fija al abrir la jornada. El estudio sigue disponible para examinar todas las especies.

**Demanda.** Al abrir se destacan cinco especies disponibles. La primera se elige entre las del nivel alcanzado. Las demás se sortean según su demanda base con menor peso para las de ayer. Al generar un pedido normal, el 52 % de las referencias procede de las destacadas, el 26 % prioriza la vitrina si tiene existencias sanas y el resto se sortea entre las especies habilitadas. Los valores son parámetros de juego. En el registro de siete días solo los pedidos por nombre suman solicitudes a una especie. Cada rasgo solicitado suma la cantidad del pedido. Las unidades vendidas se cuentan aparte.

**Encargos.** Se anotan hasta tres retiros para la próxima apertura sin anticipos, reservando la cita. El jugador puede preparar la planta antes o durante el retiro. Reagendar conserva las condiciones y el pedido original. La demanda se registra una sola vez. Las macetas se descuentan juntas al cobrar y se priorizan los ejemplares más sanos. Los encargos no caducan mientras el juego esté cerrado.

**Cultivo.** Cata deja seis macetas de partida en la vitrina y mantiene su regalo de sobres en el vivero. El proveedor del mostrador cotiza una unidad con maceta y sustrato. El vivero 3D vende sobres o material vegetal y descuenta el sustrato de cada recipiente. En ambos casos se usa el saldo del local. La opción de exhibir transfiere un ejemplar listo al inventario de la especie y libera el recipiente sin pagar dos veces. En vitrina se agrupan los ejemplares por especie y salud, incluidas las diferentes variantes visuales.

Con más dificultad, el cultivo por turnos pide verificar riego, luz y hasta tres ajustes de humedad. La tolerancia pasa de 12 a 7 y luego a 3 puntos. Un error reduce la salud entre 10 y 50 puntos. El costo para recuperar el lote crece con el daño. En el mundo 3D las especies exigentes tienen intervalos de humedad más estrechos y necesitan revisiones más seguidas. Las más costosas exigen al menos 95 % de salud en el mostrador. Si falta un comprador, el mayorista acepta ejemplares listos y paga una fracción del precio de referencia según la dificultad.

## Archivos y pruebas

- [Voces](voces.js) contiene 200 líneas en 19 situaciones y 24 variantes de las seis plantas de Cata. [Detalles](detalles.js) aporta 32 preguntas con dos respuestas por rasgo.
- [Catálogo](catalogo.js) relaciona las fichas del estudio con nivel, precio, demanda, cuidado, etiquetas y consejo. [Jornada](jornada.js) decide la rotación, los pedidos y el cobro. [Retratos](retratos.js) y [visitante](visitante.js) comparten 96 identidades. Entre visitas espontáneas se excluyen los 12 últimos clientes. Un retiro conserva la identidad.
- El cuaderno guarda la jornada en la misma revisión que el vivero. Para continuar, abre el mismo archivo con el mismo perfil del navegador. El guardado de una ruta local puede quedar separado del de otra copia descargada.

Con las dependencias instaladas, desde la raíz y con Chromium de Playwright o la variable BROWSER configurada, ejecuta las pruebas.

```sh
node build.js
node build.js --test
node --test tests/core.test.js tests/barrio/*.test.js tests/vivero/*.test.js tests/manos/*.test.js
node tests/barrio/mostrador.js
node tests/vivero/recorrido.js
node tests/browser.js
```

Para generar el HTML que abre directamente la visita, ejecuta `node build.js --mostrador`. Con `Esc` se vuelve al local. La compilación normal entra por la vereda.
