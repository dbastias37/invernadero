# Una campaña en el local

El punto de entrada es `src/game.js`. En la portada se registra la florería y se crea el personaje. Al entrar, `src/turno.js` asocia la mira y el objeto en la mano a acciones concretas. El HUD muestra el gesto posible, el objetivo siguiente y, al mantener H, el plano. El banco botánico y el mesón de ensayo están en el recorrido de práctica.

## Estado y acciones

| Módulo | Responsabilidad |
| --- | --- |
| `campana/index.js` | Crear, comprobar, publicar y guardar la partida local. La partida de primera persona comienza con $12.000.000 CLP y un identificador propio |
| `campana/jornada.js` | Identidad, perfil, compras, obras, ubicación y recuperación de tiempo al regresar |
| `prologo/` | Pantalla del notebook, correo, llamada, pedido, apertura del paquete, mensajes y foto |
| `prologo/pantalla.js`, `prologo/expositor.js` y `proveedor/` | Tienda del notebook con visor 3D y foto, cesta, cobro, plazos y reparto en la vereda |
| `huerto/` y `vivero/` | Suelo, reservas, semillas, agua, crecimiento, trasplante, revisión de hojas y cosecha |
| `obras/` | Superficies, avances, colores, acabados, basura, reparación, basurero al fondo del invernadero, compostera y decoración de pie |
| `barrio/`, `ventas/` y `precios/` | Personas, recorridos, preguntas, demanda, presupuesto, etiquetas y libreta |
| `campana/ventas.js` | Verificar la oferta con los ejemplares reales. Resolver encargos y publicar un solo asiento por lote cobrado |
| `campana/red.js` y `barrios/` | Licencias, arriendo, traslado, planos por sede, ambiente local e informe al regresar |
| `campana/gestion.js`, `campana/caja.js` y `campana/delegacion.js` | Locales con L en el notebook, autorizaciones de la vecina, ventas por comisión y balance de la campaña |
| `campana/tiempo.js`, `cuidados/` y `fotones/` | Reloj compartido, agua, suelo, diagnóstico, exposición y consumo |
| `expansion/` y `bancales/` | Volumen de la nave, carpintería, techo por tramo, macetas del catálogo y bancales a medida |
| `cosechas/` | Separación de órganos, identidad, preparación y pesaje de lotes |
| `campana/herbario.js`, `campana/libreta.js` y `libro/` | Herbario con B y guía de bolsillo con N o con E sobre los libros del escritorio. Historia compartida, modelos, raíces, ejercicios y fotos |
| `campana/camara.js` | Encuadre del mundo antes de dibujar la mano, zoom, disparo y comparación en el libro |
| `bancales/rosetas.js` | Composición de dos plantas en un cuenco compatible, precio de conjunto y separación |
| `musica.js` y `audio/` | Catorce temas y cinco anteriores con sintetizadores sin percusión, ambiente y sonidos de labores |
| `prologo/archivo.js`, `respaldo.js` y `auxilio/` | Archivo con G en el notebook, exportación, ensayo del día 4, copia anterior, reposición por Cata y comprobantes de devolución |
| `site.js` | Distribución de objetos, relaciones de apoyo y anclaje del lavadero por partida |

Cada cambio de campaña se aplica a una copia. Si otra pestaña guardó una revisión distinta, la operación se descarta. Se simula el crecimiento de todas las sedes y solo se dibuja la visitada. Una planta en la pala mantiene reservada su posición anterior hasta que se deposita en el destino. En una interrupción vuelve al origen. Q-Express deja el regalo de Cata en la vereda junto al pedido inicial. La campaña recuerda si la caja está en el suelo, en las manos o sobre el mesón negro y conserva el avance de la apertura. El último gesto entrega el contenido una sola vez. La cobertura de las paredes se conserva como una máscara por superficie.

Las etapas del cajón se montan con seis arrastres separados y quedan asociadas a la pieza del plano de 3 × 2 sectores. Las macetas conservan su identidad al trasladarlas, al mover una repisa cargada y al fijar un giro. No hay cobro al atar una etiqueta ni al aceptar una contraoferta. Se valida de nuevo el lote al retirar la boleta.

Q-Express reúne los pedidos de Casa&Jardín y de Amiga una vez por día y sede. Sale en cuanto todos los bultos pendientes están preparados. Las compras posteriores esperan hasta el día siguiente. Con E se habla con el repartidor, con E se elige sitio y se confirma sobre la vereda. Q rechaza la ayuda. Las cajas conservan su posición y se pueden abrir en cualquier orden. Antes de retirar la cinta se puede devolver el paquete completo con un arrastre hacia arriba y otro a la izquierda, o cancelar hacia abajo. Para abrirlo se baja la cinta, se separan las solapas a izquierda y derecha y se retira el contenido hacia arriba. El último paso incorpora el equipo o la obra sin repetir el pago. En la cosecha de papa, tras la aporca y la maduración, la pala se mueve de lado y hacia abajo. Con Q se libera la mano para extraer cada papa hacia arriba.

## Integración entre locales

`barrios/plantas.js` define el salón original, la alcoba de La Placita y las dos alas de Pasaje Claro. El notebook reúne **Viajes e informe**, **Mi ausencia** y **Balance**. Cada arriendo exige tres jornadas positivas y goteo o cuidado encargado. El depósito de $2.500.000 se paga una vez por nueva sede. La carta de la oficina está en el atril junto al taller.

La campaña activa y el vivero activo conservan sus rutas anteriores. Las sedes en espera se guardan en `red.reposo`. Solo hay un libro de caja y una licencia activa. El cambio de sede reemplaza la vista después de validar y guardar la operación completa. El plano de cada licencia se guarda con un sufijo por barrio. Una maceta estándar viaja a un lugar equivalente desocupado. Una maceta de catálogo se transfiere con su compra si hace falta. La numeración de ejemplares continúa desde el máximo compartido.

El intervalo ordinario usa posiciones de la escena y horarios de lámparas. Se avanza por tramos de hasta un minuto de cultivo, con detección de encendido y apagado en cada tramo. En reposo se limita la sequía y se evita el contagio. Fuera de sesión se detiene la facturación. Las metas económicas usan los costos de referencia del capítulo 16 y el costo del catálogo para las demás plantas.

La autorización se limita a una ausencia. Se puede cerrar, pedir riego gratuito o delegar ventas. De 8 a 20 h se evalúa una visita cada 90 segundos dentro del cupo diario. Se comprueban la identidad, etiqueta y salud de cada ejemplar, los encargos pendientes, la reserva de vitrina, el descuento máximo y el margen. Una venta retira la maceta y liquida el importe y el 8 % de comisión redondeado al peso. El balance separa los costos estimados de reposición de los desembolsos reales. La distribución entre operación y obras es orientativa.

## Continuidad

El almacenamiento del navegador usa `invernadero.campana.v1` y claves de distribución por licencia. La partida visible se pausa al abrir la pausa. Al ocultar la pestaña se cierra la admisión excepto si hay una transacción en caja. Al volver, el cálculo de ausencia se consume una sola vez y tiene un tope de ocho horas. Se conserva el límite de trasplante del almácigo y se protegen las plantas de nuevas plagas por ausencia.

Los reductores de la campaña anterior permanecen para verificar partidas y pruebas históricas. Al cargar se conserva el fondo de caja y se intenta trasladar cada planta antigua de vitrina a su recipiente. Los pedidos que dependían de páginas del libro antiguo no tienen una conversión completa al nuevo diálogo. Para probar la historia desde el correo conviene una campaña nueva en otro perfil del navegador si se quiere conservar la anterior.

Consulta el [recorrido para jugar](../../README.md) y la [matriz de pruebas](../../PRUEBAS.md).
