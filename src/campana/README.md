# Una campaña en el local

El punto de entrada es `src/game.js`. En la portada se registra la florería y se crea el personaje. Al entrar, `src/turno.js` asocia la mira y el objeto en la mano a acciones concretas. El HUD muestra el gesto posible, el objetivo siguiente y, al mantener H, el plano. El banco botánico y el mesón de ensayo están en el recorrido de práctica.

## Estado y acciones

| Módulo | Responsabilidad |
| --- | --- |
| `campana/index.js` | Crear, comprobar, publicar y guardar la partida local. La partida de primera persona comienza con $12.000.000 CLP y un identificador propio |
| `campana/jornada.js` | Identidad, perfil, compras, obras, ubicación y recuperación de tiempo al regresar |
| `prologo/` | Pantalla del notebook, correo, llamada, pedido, apertura del paquete, mensajes y foto |
| `huerto/` y `vivero/` | Suelo, reservas, semillas, agua, crecimiento, trasplante, revisión de hojas y cosecha |
| `obras/` | Superficies, avances, colores, acabados, basura, reparación y colocación de cuadros |
| `barrio/`, `ventas/` y `precios/` | Personas, recorridos, preguntas, demanda, presupuesto, etiquetas y libreta |
| `campana/ventas.js` | Verificar la oferta con los ejemplares reales. Resolver encargos y publicar un solo asiento por lote cobrado |
| `campana/red.js` y `barrios/` | Licencias, arriendo, traslado, abonos de las jornadas y ambientes locales |
| `campana/tiempo.js`, `cuidados/` y `fotones/` | Reloj compartido, agua, suelo, diagnóstico, exposición y consumo |
| `expansion/` y `bancales/` | Volumen de la nave, carpintería, techo, muestrario y obras |
| `cosechas/` | Separación de órganos, identidad, preparación y pesaje de lotes |
| `campana/herbario.js` y `campana/libreta.js` | Historia botánica compartida y reconstrucción de muestras 3D, búsqueda y ejercicios |
| `campana/camara.js` | Encuadre del mundo antes de dibujar la mano, zoom, disparo y comparación en el libro |
| `bancales/rosetas.js` | Composición de dos plantas en un cuenco compatible, precio de conjunto y separación |
| `musica.js` y `audio/` | Cinco temas con percusión OGG integrada y síntesis de ambiente y labores |
| `respaldo.js` y `auxilio/` | Exportación, ensayo del día 4, copia anterior y reposición por Cata y validación del pago para devolver sobres |
| `site.js` | Distribución de objetos, relaciones de apoyo y anclaje del lavadero por partida |

Cada cambio de campaña se aplica a una copia. Si otra pestaña guardó una revisión distinta, la operación se descarta. Se simula el crecimiento de todas las sedes y solo se dibuja la visitada. Una planta en la pala mantiene reservada su posición anterior hasta que se deposita en el destino. En una interrupción vuelve al origen. La caja de Cata guarda cada gesto terminado y la cobertura de las paredes se conserva como una máscara por superficie.

Las etapas del cajón se montan con seis arrastres separados y quedan asociadas a la pieza del plano de 3 × 2 sectores. Las macetas conservan su identidad al trasladarlas, al mover una repisa cargada y al fijar un giro. No hay cobro al atar una etiqueta ni al aceptar una contraoferta. Se valida de nuevo el lote al retirar la boleta.

## Integración entre locales

La campaña activa y el vivero activo conservan sus rutas anteriores. Las sedes en espera se guardan en `red.reposo`. Solo hay un libro de caja y una licencia activa. El cambio de sede reemplaza la vista después de validar y guardar la operación completa. El plano de cada licencia se guarda con un sufijo por barrio. Una maceta estándar viaja a un lugar equivalente desocupado. Una maceta de catálogo se transfiere con su compra si hace falta. La numeración de ejemplares continúa desde el máximo compartido.

El intervalo ordinario usa posiciones de la escena y horarios de lámparas. Se avanza por tramos de hasta un minuto de cultivo, con detección de encendido y apagado en cada tramo. En reposo se limita la sequía y se evita el contagio. Fuera de sesión se detiene la facturación. Las metas económicas usan los costos de referencia del capítulo 16 y el costo del catálogo para las demás plantas.

## Continuidad

El almacenamiento del navegador usa `invernadero.campana.v1` y claves de distribución por licencia. La partida visible se pausa al abrir la pausa. Al ocultar la pestaña se cierra la admisión excepto si hay una transacción en caja. Al volver, el cálculo de ausencia se consume una sola vez y tiene un tope de ocho horas. Se conserva el límite de trasplante del almácigo y se protegen las plantas de nuevas plagas por ausencia.

Los reductores de la campaña anterior permanecen para verificar partidas y pruebas históricas. Al cargar se conserva el fondo de caja y se intenta trasladar cada planta antigua de vitrina a su recipiente. Los pedidos que dependían de páginas del libro antiguo no tienen una conversión completa al nuevo diálogo. Para probar la historia desde el correo conviene una campaña nueva en otro perfil del navegador si se quiere conservar la anterior.

Consulta el [recorrido para jugar](../../README.md) y la [matriz de pruebas](../../PRUEBAS.md).
