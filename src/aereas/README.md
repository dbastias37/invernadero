# Aéreas y semiaéreas

En **Tutorial → Macetas y poda** puedes practicar sin cambiar la campaña. Empiezas con las tijeras en la mano, frente a un potus con precio. A la izquierda hay tres especies en un colgante. Javiera quiere comprar el potus.

## Comprar y colgar

1. En el notebook, abre Rama y Clavo y elige **Aéreas**, junto a Maceteros. Elige techo o pared y recorre los modelos con la rueda. En el visor puedes girar, acercar y ver una foto con un ejemplo de cultivo.
2. Las flechas cambian una opción por vez. Pulsa el nombre de la cuerda para cambiar de fibra sin perder el color. Ajusta trenzado, argolla, material y diámetro. La cesta mantiene la combinación de cada artículo y el proveedor vuelve a calcular su precio.
3. Puedes pedir el conjunto, solo el colgante o macetas de recambio. Los recambios encajan en colgantes de la misma serie. **Ver plantas compatibles** filtra los sobres y esquejes que admite cada montaje.
4. Recibe el pedido en el muelle. Abre la rueda, cambia de categoría con las flechas arriba y abajo, elige **Aéreas** y confirma con clic izquierdo o E. Mira al techo o a una pared lateral de la tienda o del invernadero. Un aro verde indica que hay espacio. En el techo puedes ajustar la altura con la rueda. Pulsa E para instalar o Q para cancelar.
5. Apunta al soporte vacío con manos libres y pulsa E para encajar un recambio. Llena con el saco, nivela, planta y riega como en una maceta de mesa. Cada recipiente de un triple se cultiva por separado. Para mover el conjunto, vuelve a pulsar E con las manos libres.

## Crecimiento de las colgantes

Las nueve colgantes empiezan con un esqueje visible. Al enraizar salen guías largas, brotes cortos alrededor del borde y ramificaciones laterales. Cada especie tiene su propia longitud de caída. Las hojas y los tallos comparten una malla por ejemplar y conservan los mismos nudos en la tienda y en el visor.

En un soporte de techo o pared el desarrollo y el rebrote avanzan al 65 % del ritmo base, antes de aplicar los efectos de luz, agua y plagas. Las mismas especies en macetas de mesa mantienen su ritmo habitual.

## Cortar una guía

Las tijeras están en la rueda, en Aéreas. Se activan en potus, filodendro corazón, tradescantia, cola de burro, collar de perlas, collar de bananas, collar de corazones, flor de cera y cactus muérdago. Las suculentas compactas de pared conservan la inspección normal.

Con las tijeras en la mano, mira una guía y pulsa **E**. Arrastra para girar, amplía con la rueda o desplaza la vista con Mayús y arrastre. Mueve el cursor sobre una hoja o tallo y pulsa para fijar la selección. Ajusta el nudo con las flechas o el deslizador. El color durazno marca lo que saldrá, incluidos los brotes laterales que dependan del tramo. La longitud se suma sobre los tallos, en centímetros.

**E** o **Cortar** confirma. **Q** suelta la selección. El clic derecho o Escape cierra el visor. El tejido retirado sirve para compost. El rebrote sigue el tiempo de crecimiento activo de la planta y sus condiciones de luz, agua y sanidad.

## Vender

En el salón, pulsa T y anuda el precio habitual. Después del acuerdo con el cliente, apunta al ejemplar reservado con las manos libres y pulsa E. Las cuerdas y la argolla se guardan en una bolsa. Lleva el conjunto al mostrador, pulsa E y saca la boleta con el gesto habitual. El cliente sale con la planta y la bolsa en manos distintas. En un soporte triple solo se retira la plaza vendida.

## Comprobación

Ejecuta `node --test tests/aereas/*.test.js` para verificar configuraciones, cobro, entrega, inserción, trasplante, poda, rebrote, venta y recarga. `npm run taller` prepara las dos entradas HTML y el ZIP de producción.
