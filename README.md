# Invernadero · Fuera de oficina

Proyecto de María Paz y Diego. Simulador de jardinería y comercio en primera persona ambientado en una antigua florería chilena. El título es provisional.

**Estado actual** · Diseño de juego 0.2 y primer encargo de desarrollo visual. Esta entrega contiene la documentación y el plano. La implementación jugable empieza con el prompt 01.

## Empezar aquí

1. Abrir [Invernadero_Prompt_01_Escenario.md](Invernadero_Prompt_01_Escenario.md) para construir el primer escenario. El encargo abarca exterior, interior, puertas, apoyos, maceteros vacíos, objetos y sol de ensayo. La escena empieza sin menús.
2. Consultar [Invernadero_Diseno_y_Desarrollo.md](Invernadero_Diseno_y_Desarrollo.md) para los sistemas completos y el plan de producción. Los capítulos 03, 04, 09, 10, 18, 19 y 21 son los más relevantes para esta fase.
3. Usar [Invernadero_Nivel.json](Invernadero_Nivel.json) para las medidas en centímetros. El origen es la esquina superior izquierda del salón. El [plano editable](Invernadero_Plano.svg) conserva la distribución de referencia.

![Planta de Segunda Hoja con el salón a la izquierda y el invernadero a la derecha](Invernadero_Plano.png)

## Decisiones de ritmo

En la partida el tiempo corre a ritmo fijo. Para el escenario hay un reloj auxiliar que permite evaluar la incidencia de luz sin alterar el cultivo. En la campaña, una planta joven tarda entre 6 y 22 minutos de cultivo de referencia en quedar lista para la venta. La atención se concentra en una sola sucursal a la vez.

## Primera prueba de escena

Entrar desde la vereda, cruzar la mampara por la puerta de servicio, tomar una maceta y dejarla sobre una repisa. Mover el mueble con su carga y observar cómo cambia la sombra sobre la madera. El primer hito termina ahí.

La base técnica de referencia es [Q-Express](https://github.com/dbastias37/q-express/tree/eae83e8e8151b4e5b3261be614f35866dfe047c9). Los dos proyectos se mantienen separados.

