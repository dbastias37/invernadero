# Amiga 3.0

La escultura calicó de Invernadero conserva el esqueleto de Amiga. Para el perfil de la cara, el espacio entre los ojos y los pabellones de las orejas se midió el modelo [An Animated Cat](https://sketchfab.com/3d-models/an-animated-cat-aec25699660043a29595f9572149d1e8) de [Evil_Katz](https://sketchfab.com/Evil_Katz), disponible bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El nuevo hocico, los párpados, las vibrisas, el pelaje y los movimientos se generan en el proyecto.

El descenso se diseñó a partir de cuatro fotogramas aportados al proyecto y de los tiempos de apoyo de Wu y colaboradores, [Contributions of Limb Joints to Energy Absorption during Landing in Cats](https://doi.org/10.1155/2019/3815612), tabla 2. La velocidad y las poses se adaptaron a las medidas de los muebles y a la escala de Amiga.

Para la subida al mesón se tomó como referencia la secuencia de apoyos al saltar a una plataforma de [Van de Meché, Locomotion in the Cat, p. 48](https://repub.eur.nl/pub/26836/760428_Meche%2C%20Fransiscus%20Gerardus%20Antonius%20van%20de.pdf#page=57). La fase propulsiva de 150 ms y la activación proximal antes de la distal se inspiran en [Zajac, Zomlefer y Levine, 1981](https://pubmed.ncbi.nlm.nih.gov/7241037/), sobre saltos verticales máximos. El juego calcula el vuelo y los apoyos para sus propios muebles.

Para el rostro se revisó la técnica de [Massimo Righi en 80 Level](https://80.lv/articles/realistic-3d-cat-model-groomed-in-xgen). Se esculpieron los volúmenes faciales y se ajustaron por separado la dirección y longitud del pelo en frente, mejillas y orejas. El modelo y los materiales de Amiga se generan en el proyecto.

## Amiga Equilibrio

El juego usa la escultura calicó revisada con pliegues, apoyos y fibras dinámicas. Para el aseo se adaptaron las curvas de movimiento de [An Animated Cat](https://sketchfab.com/3d-models/an-animated-cat-aec25699660043a29595f9572149d1e8) de [Evil_Katz](https://sketchfab.com/Evil_Katz), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se muestreó la toma a 30 Hz, se cambiaron los ejes y se suavizó la unión del ciclo para el esqueleto propio de Amiga. Las señales de movimiento se guardan en `src/amiga/idle.js`.
