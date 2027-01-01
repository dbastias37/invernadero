# Invernadero · Brisas 2.0

Abre `Invernadero_Brisas_2.0.html` en un navegador con WebGL 2. El visor funciona sin conexión. La vista inicial muestra el helecho espada a 0,8 m de la puerta interior, con ambas puertas abiertas y el jardinero pasando cerca. El perfil C usa movimiento ×3, peso 165 % y soltura 40 %. Para reconstruir el estudio desde el repositorio, ejecuta `node estudios/brisa/build.js` tras instalar las dependencias.

## Qué probar

1. Observa las frondas al pasar. Luego selecciona **Pasto y espigas** y compara dos espigas vecinas. La base queda anclada, las puntas no cambian de sentido al mismo tiempo. Arrastra para girar y usa **Acercar**.
2. Pulsa **Comparar las 4**. Las vistas comparten el mismo ejemplar, instante, encuadre y estado de puertas.
3. Prueba **Caléndula** y **En bandeja**. Sube el peso y observa cómo vuelven los tallos a su posición al frenar. Baja la soltura para comparar la respuesta conjunta con el movimiento independiente.
4. Con ambas puertas cerradas y en reposo, espera unos segundos. Luego prueba **Pasar cerca**. En la tienda, abre solo la puerta principal. En el invernadero, alterna la puerta interior. La distancia se mide desde la entrada de la zona seleccionada.
5. Selecciona **Restablecer** para recuperar el perfil C, la intensidad ×3, el peso al 165 % y la soltura al 40 %.

| Perfil | Qué observar |
| --- | --- |
| A · Brisa lenta | Movimiento pausado y amortiguado. |
| B · Ráfagas | Impulsos cortos y pausas de calma. |
| C · Puntas libres | Mayor flexión de las láminas y menor recorrido del tallo. |
| D · Peso y soltura | Diferencias de inercia y retorno entre ramas, hojas y flores. |

## Integración experimental

El juego usa el perfil C con los mismos parámetros de respuesta del visor. La apertura de las puertas, la distancia y el paso se obtienen de la partida. El estudio incorpora una mata de prueba original con 15 varas y 48 grupos de hojas, sin agregar una especie al catálogo. La cinta, la azucena, la caléndula, la monstera, la echeveria, el helecho espada y el ficus usan los modelos del juego. El estudio simula el paso del jardinero y el transporte sin mostrar al personaje. Los controles de comparación, peso y soltura pertenecen al visor.

El controlador toma las aperturas físicas de las puertas, la posición, la velocidad y el giro del jugador. El flujo se atenúa por distancia y apertura. La simulación no calcula turbulencia alrededor de cada mueble. La opción de movimiento reducido anula el efecto.

Cada articulación tiene un punto de apoyo y dos velocidades angulares. Se estima su respuesta mediante longitud, ancho, espesor, carga floral y densidad de hojas. Son parámetros visuales sin unidades de masa real. Se conserva la rotación de las piezas identificables al crecer. El límite es de 63 articulaciones por ejemplar. En copas muy densas se priorizan ramas identificadas, hojas grandes y finalmente pétalos. El resto sigue una deformación continua de baja amplitud. Las especies sin ramas identificadas conservan la respuesta de hojas reconocibles y el movimiento continuo.

La deformación se aplica después de interpolar el crecimiento, tanto al dibujar el follaje como al proyectar su sombra. No se escribe en la partida ni se agregan mallas por hoja. La selección mantiene las posiciones del modelo en reposo, por lo que una punta en movimiento puede desviarse del punto de selección.

## Pruebas

Desde la raíz del repositorio

```sh
node --test --test-concurrency=2 tests/vivero/*.test.js tests/vitrina/*.test.js tests/poda/*.test.js
```

Para medir el trabajo de CPU con 100 ejemplares adultos de cinco especies, ejecuta `node tests/vivero/medir-brisa.js`. El resultado excluye la construcción de modelos y el dibujo en GPU.
