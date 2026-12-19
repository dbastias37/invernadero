# El primer día en la florería

La campaña usa una sola partida local. El nombre y la letra se registran al empezar. Restaurar recupera útiles y seis plantas del local. Al abrir, Paula quiere lavanda. Mateo pregunta por un girasol que todavía falta en la vitrina. Puedes aceptar el encargo, comprar y recibir la semilla, plantarla y regarla. Pasa la noche y abre de nuevo para atender el retiro antes de las visitas normales. El cobro se registra cuando la planta cambia de manos.

## Reglas de esta campaña

- La caja empieza con $35.000 CLP. Cambiar el nombre o la letra cuesta $69.000 CLP. Cancelar un borrador o intentar registrar el mismo letrero deja el saldo intacto. Si la renovación consume toda posibilidad de comprar y ya no quedan plantas ni pedidos, Cata deja una lechuga en vitrina.
- Hay seis puestos de vitrina y seis de cultivo. Un pedido para la tienda aparta su puesto de vitrina. Un encargo para un vecino queda a su nombre hasta la entrega. El material se recibe en la misma jornada. Cada unidad incluye el recipiente y la mezcla para los trasplantes.
- El libro y el notebook comparten las 303 claves de especie, incluida la pasiflora azul O101. Conservan el órgano que se recibe, por ejemplo semilla, bulbo o esqueje. Las categorías de luz y riego, los precios y los plazos son reglas del juego.
- Los encargos del libro usan seis perfiles de desarrollo compartidos. Cada noche, los ejemplares regados completan una o varias fases. El motor simula los trasplantes a cajón y maceta. El proceso tarda entre una y tres jornadas. Si falta riego, el ejemplar espera.
- En el notebook puedes comprar sobres, elegir una variedad y hacerte cargo del ejemplar en el invernadero. Estos cultivos avanzan al recorrer el local o al adelantar un minuto desde el cuaderno. Controla el agua y las plagas y trasplanta los brotes de la bandeja a una maceta libre.
- El mostrador también ofrece los ejemplares del notebook que hayan alcanzado la etapa de venta, estén hidratados y libres de plaga. Tienen su propia maceta, sin ocupar las seis plazas de la vitrina. Al atender un pedido se vende primero la planta de la vitrina. Si la venta sale del invernadero, se libera la maceta y se registra el precio del libro. Una venta directa desde el notebook usa el precio de la variedad. Ambas operaciones comparten el saldo del local.
- Los retiros listos tienen prioridad en la siguiente apertura. Posponer un retiro conserva el lugar y el precio acordado. El pedido se vuelve a ofrecer cuando se abre la tienda. El dinero de la venta entra una sola vez, al entregar.
- La partida se escribe en el almacenamiento local del navegador después de cada cambio. El guardado depende del perfil y, al abrir un HTML descargado, puede depender de su ruta. Con el almacenamiento bloqueado se puede jugar durante la sesión. El guardado no se comparte entre dispositivos.

## Integración

`index.js` expone `crearCampana()`. La vista usa `leer()` y `suscribir(fn)`. Cada `accion(tipo, datos)` trabaja sobre una copia, comprueba el saldo y las ubicaciones y devuelve `{ok,mensaje,persistente}`. Al recargar, una acción repetida sobre un pedido avanzado o sobre el cliente anterior se descarta. Si otra pestaña cambió la partida, la pestaña antigua pide recargar.

| Módulo | Papel |
| --- | --- |
| `catalogo.js` | Unifica las fichas por su ID de estudio y genera peticiones por nombre, rasgos, familia, luz y riego. |
| `comercio.js` | Aplica restauración, lotes, ofertas, reservas, retiro, cobro y despedida con las funciones de logística. |
| `ciclo.js` | Mantiene un cultivo aislado por pedido. Usa el reductor de cultivo para siembra, agua, desarrollo y trasplantes. |
| `vivero.js` | Ejecuta las órdenes del notebook con el motor del vivero, registra los movimientos de caja y muestra los ejemplares aptos en el libro. |
| `index.js` | Conserva la identidad del local, los clientes y los encargos junto a la contabilidad. El HUD, el libro y la escena leen el mismo estado confirmado. |

Para verificar el circuito completo desde la raíz del proyecto, ejecuta `node --test tests/campana/*.test.js tests/logistica/*.test.js tests/cultivo/*.test.js`.
