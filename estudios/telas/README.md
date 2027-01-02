# Taller de telas · Invernadero

Para el estudio 3D de personaje, empieza por [la interfaz del módulo](../../src/personas/textil/index.js) y [los dos adaptadores](../../src/personas/textil/adaptadores.js). Las medidas corporales y la pose llegan desde el editor. Los moldes son independientes del guardado de campaña. El taller no se importa desde el juego ni cambia los once índices del perchero.

## Una prueba de un minuto

1. Con **Suéter de franjas**, elige **Pose T** y mira el brazo de perfil. Baja la gravedad a cero y vuelve a 9,81 m/s². El tejido libre cede entre el hombro y el puño.
2. Selecciona **Falda con vuelo** y **Girar**. Espera una vuelta, pulsa **Frenar** y observa el borde inferior a **0,3×**. Frenar detiene el cuerpo. El botón de pausa detiene también la simulación.
3. Repite con la misma tela a 180 y 540 g/m². Después deja fijo el gramaje y cambia solo la rigidez. Si cambias el tejido completo, también cambian la elasticidad, el espesor, el acabado y la pérdida de movimiento.
4. Elige **Maniquí → Cargar JSON** para abrir un guardado v1 de [Maniqui.html](../../assets/estudio/Maniqui.html) o [Jardinera.html](../../assets/estudio/Jardinera.html). **Mi pose** vuelve a la postura importada. El JSON se procesa localmente. La prueba sustituye la ropa del editor y conserva las medidas, la postura y el tono. La apariencia de la jardinera se muestra sin su uniforme base.
5. Arrastra para girar la cámara, acerca con la rueda o con **+** y desplaza en vertical al ampliar. **Malla** muestra la superficie subdividida de la prenda seleccionada. Las fichas aplican la combinación de molde y tejido más próxima.

Desde la raíz del proyecto, con las dependencias de `npm ci` y Chromium de Playwright disponibles, ejecuta lo siguiente.

```sh
node estudios/telas/build.js
node --test tests/personas/*.test.js
node tests/personas/telas.js
```

El primer comando genera `dist/Invernadero_Taller_de_Telas.html`. Abre esa copia con Chrome o Edge y WebGL 2. Incluye Three.js, tipografías y geometría. El archivo de plantilla `visor.html` necesita la compilación. Si se reorganiza el código de los editores v1, revisa los límites de extracción de [build.js](build.js) y vuelve a probar ambos JSON.

## De las 20 imágenes a seis moldes

Los números siguen el orden de los adjuntos. Los originales quedan fuera del repositorio. [El catálogo](../../src/personas/textil/catalogo.js) contiene una ficha por número. Los dibujos de fibra y color se calculan en coordenadas de la tela. No hay fotografías incrustadas. En 05 y 06 se ve un conjunto por detrás y por delante. Las dos vistas informan sobre el volumen, pero no permiten cronometrar el balanceo.

| Ref. | Construcción que explica la silueta | Cómo reproducirla y qué observar |
| --- | --- | --- |
| 01 | Suéter a franjas, cuello redondo y puño angosto | Aumentar el contorno de la manga antes de recogerlo al puño. El pliegue se desplaza con la flexión. La franja sigue al hilo. |
| 02, 03, 07 | Cárdigan abierto, hombro caído, cuadros y diferentes largos | Separar las tapetas delanteras. Dar holgura bajo la axila. El delantero del lado que se eleva asciende y el opuesto cuelga. Los botones de 02 son un detalle pendiente. |
| 04, 05, 06 | Módulos de croché cuadrados y en rombo | Conservar la orientación del motivo entre piezas. La textura sugiere el bucle. Para modelar uniones rígidas, reforzar solo las líneas de unión. |
| 08 | Suéter estampado, camisa más larga y pantalón globo | Partir del suéter y ampliar el barril hacia el bajo. El puño del pantalón tendría que cerrarse más. La camisa vista y el motivo de hongos son variantes de arte. |
| 09, 10 | Polar con cuello alto y canesú de hojas, cerrado y abierto | El molde de frutilla fija el cierre central en la versión cerrada. Para la abierta usar el corte de cárdigan con polar y rehacer las vistas del cierre. |
| 11, 12, 13, 18 | Pantalón barril de tartán, vichy y liso | Separar las perneras. Curvar el costado hacia fuera a la altura de la rodilla y recuperar ancho al tobillo mediante pinza, recorte o estrechamiento. No inflar toda la pierna ni copiar las cotas de las capturas. |
| 14, 15 | Felpa holgada, manga larga, capucha y ajuste inferior | Usar el polerón como base. Reservar holgura interior en el codo. La capucha y el cordón necesitarían paños y puntos de apoyo propios. |
| 16, 17 | Polerón con paños de color y versión de cuello envolvente | Colocar las diagonales en el patrón. El cierre separaría las piezas de 17 y su bajo tendría más vuelo que la pretina de 16. |
| 19, 20 | Falda deportiva y falda larga de camuflaje | Fruncir en la pretina y soltar el ruedo. Mantener el paño por delante de ambas rodillas al avanzar. El visor usa el camuflaje de 20, con el tejido intercambiable para probar 19. |

El taller representa seis cortes con acabados de muestra. No contiene veinte conjuntos terminados, moldes de confección a escala, hilo individual, costuras industriales ni simulación de accesorios. Cambiar tejido conserva el dibujo del molde para aislar la respuesta del material.

## Qué se simula

**Corte y apoyos.** [patrones.js](../../src/personas/textil/patrones.js) genera anillos siguiendo el cuerpo. La manga se transporta alrededor del codo, incluso en T. Hay anclajes en los hombros, el cuello, los puños y las pretinas. El cárdigan deja el frente abierto. La falda une ambos lados en un solo contorno. El volumen base y los frunces pequeños proceden del corte. Los desplazamientos grandes responden a la pose, la gravedad y la velocidad previa.

**Masa y gravedad.** El área de cada triángulo de la pose de corte se reparte entre sus tres nodos. La masa en kg es el área en m² multiplicada por los g/m² y dividida por 1.000. El peso en newtons es esa masa multiplicada por la gravedad. A igual gravedad, una mayor masa no aumenta por sí sola la aceleración de caída libre. Sí cambia la respuesta frente a la resistencia del aire, las fuerzas elásticas y los apoyos. La cifra del visor es una estimación del paño modelado, sin cierres, forro ni márgenes de costura.

**Inercia.** [dinamica.js](../../src/personas/textil/dinamica.js) conserva la posición anterior en el espacio del mundo. Por eso el borde sigue después de frenar el cuerpo. La pérdida interna y el arrastre lineal por área atenúan esa velocidad. No hay un reloj que haga oscilar las prendas en reposo. El sistema usa pasos de 1/120 s, dos pasadas XPBD por paso y distensibilidad dividida por el paso al cuadrado. Los enlaces horizontales, verticales y diagonales tienen valores distintos. Un segundo vecino y una fuerza suave hacia el molde aproximan la resistencia a doblarse. El radio máximo de separación limita los desplazamientos rápidos.

**Contacto y detalle.** Cápsulas en los miembros, suelo y [planos de apoyo de la falda](../../src/personas/textil/apoyo.js) protegen el paso de ambas piernas. [malla.js](../../src/personas/textil/malla.js) subdivide al dibujar, reutiliza los pesos y conserva las coordenadas UV. [tejido.js](../../src/personas/textil/tejido.js) genera el color y el relieve al vestir. Las extremidades pares comparten material. El cierre de la textura duplica vértices de dibujo, sin duplicar masa.

**Límites.** Es un modelo híbrido para un personaje en primer plano. No resuelve autocolisión, fricción entre prendas, contacto continuo con objetos o delantal, ni la curvatura exacta de cada hilo. El torso se protege con holgura y límites de movimiento. Puede haber cruces al sentarse, con medidas extremas, entre las dos capas o al atravesar el cuerpo con las manos. No activar en todos los clientes sin medir el costo en los equipos objetivo.

## Calibración inicial

Estos valores son hipótesis de trabajo elegidas para esta retícula. El aspecto de una foto no identifica composición, espesor, masa, elasticidad ni amortiguación exactos.

| Tejido | g/m² | Espesor de contacto, mm | Uso inicial |
| --- | ---: | ---: | --- |
| `punto` | 420 | 4,2 | Bucles visibles y manga globo flexible |
| `crochet` | 510 | 5,1 | Bloques gruesos, bordes con cuerpo |
| `polar` | 310 | 4,0 | Superficie mate y volumen con poco rebote |
| `felpa` | 350 | 2,3 | Polerón amplio y pliegues redondeados |
| `popelina` | 135 | 0,45 | Pantalón liviano con frunces pequeños |
| `sarga` | 260 | 1,1 | Costado de barril y falda con forma |
| `jersey` | 185 | 0,8 | Punto fino y ruedo flexible |

Para afinar una tela real, pesar un cuadrado de 20 × 20 cm y multiplicar sus gramos por 25. Filmar una tira colgante con regla y otra apoyada en el borde de una mesa. Repetir en dos direcciones y al sesgo. Ajustar primero la longitud y el ancho en reposo, luego la flexión con la distancia en voladizo. Al soltar la tira, comparar el desplazamiento máximo y el tiempo que tarda en estabilizarse. Por último repetir marcha y parada en el cuerpo, conservando idénticos encuadre, pose y gravedad.

## Integración en el estudio de personaje

La entrada es [src/personas/textil/index.js](../../src/personas/textil/index.js). El ejemplo se importa desde la carpeta de este estudio. Las variables `B`, `m` y `ground` son las que calcula el editor después de `deform()`. La raíz de Three.js debe estar en metros, con Y arriba, Z al frente y escala estable. El editor original usa WebGL propio. El [visor](visor.js) muestra cómo dibujar el cuerpo y la prenda en la misma escena de Three.js.

```js
import {crearPrenda, desdeManiqui} from '../../src/personas/textil/index.js'

// Cortar una vez, en reposo. B y m identifican las articulaciones y medidas.
const pose = desdeManiqui(B, m, ground)
const manga = crearPrenda(raiz, 'sueter', pose, {tejido: 'punto'})
const falda = crearPrenda(raiz, 'falda', pose, {tejido: 'jersey'})

function despuesDeAnimar(dt, B, m, ground) {
  const actual = desdeManiqui(B, m, ground)
  manga.paso(dt, actual)
  falda.paso(dt, actual)
}
```

- Los dos lados se leen en orden anatómico derecho e izquierdo. Cada uno lleva `hombro`, `codo`, `muneca`, `cadera`, `rodilla` y `tobillo` como vectores locales. El adaptador resta el suelo del editor y convierte cm a m una sola vez. Los semianchos y radios se reciben en metros.
- Para el jardinero del juego crea `const leer = lectorVivero(modelo)` una vez y pasa `leer()` después de cada `modelo.pose(...)`. Se infiere el centro de los anillos de la malla. [modelos.js](modelos.js) oculta las prendas originales solo en la copia de prueba.
- `paso(dt, pose)` recibe segundos. `ajustar({gramaje:350, rigidez:1.2, gravedad:9.81})` cambia propiedades en vivo. `masaKg` y `nodos` informan masa y número de puntos físicos. El suelo por defecto está en Y = 0.
- Al teletransportar o cambiar instantáneamente de postura, llama a `recolocar(pose)`. Un intervalo mayor de 0,1 s reinicia el estado en la pose recibida. Para una frenada real, mantén la pose fija y sigue llamando a `paso`.
- Al cambiar de molde, tejido, escala o proporciones, llama a `retirar()` y vuelve a cortar en reposo. El visor genera las texturas al crear la prenda. No recrear mallas en cada cuadro.
- [Pruebas de física y geometría](../../tests/personas/textil.test.js) y [prueba del visor y de los dos archivos JSON](../../tests/personas/telas.js).

## Lecturas y decisiones

- [CottonWorks, Knit Basics](https://cottonworks.com/learning-hub/knitting/knit-basics/) explica cómo los bucles dan movilidad al punto. [Johanna Lundström, Gathered Sleeves and Cuffs](https://www.thelaststitch.com/gurli-sew-along-the-gathered-sleeves-and-cuffs/) y [Birgitta Helmersson, ZW Jumper](https://www.birgittahelmersson.com/blogs/tutorials/sewing-the-zw-jumper) orientan el frunce y el remate de la manga.
- [Seamwork, Iggy Pants](https://www.seamwork.com/sewing-patterns/introducing-the-iggy-pants) describe el uso de pinzas para cerrar la pernera. [Sheila Wong, Gathered Skirt](https://www.swfds.com/sewing-blog/sewing-tutorial-gathered-skirt) muestra cómo repartir tela adicional alrededor de la cintura.
- [Wang, Ramamoorthi y O’Brien, 2011](https://jamesobrien.com/papers/Wang-DDE-2011-08/index.html) estudian la respuesta direccional y no lineal de telas medidas. [Marvelous Designer](https://www.marvelousdesigner.com/en-au/manuals/articles/47358460243737) separa gramaje de [resistencia a la flexión](https://support.marvelousdesigner.com/hc/en-us/articles/47358432358809-FABRIC-PHYSICAL-PROPERTIES-Adjust-Bending-Weft-Warp). Los valores de este módulo son propios.
- [Baraff y Witkin, 1998](https://ai.stanford.edu/~latombe/cs99k/2000/cloth.pdf) distinguen efectos internos, arrastre y fuerzas externas. [Bridson, Marino y Fedkiw, 2003](https://graphics.stanford.edu/papers/cloth2003/cloth.pdf) tratan flexión y contacto con personajes. El taller simplifica ambos aspectos.
- [Macklin, Müller y Chentanez, XPBD, 2016](https://matthias-research.github.io/pages/publications/XPBD.pdf) fundamenta las restricciones con distensibilidad. [Macklin y colaboradores, Small Steps in Physics Simulation, 2019](https://mmacklin.com/smallsteps.pdf) motiva el uso de subpasos pequeños.
