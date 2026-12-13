# TEP Visual Simulator

[Explorar la versión web](https://victormm199813-glitch.github.io/tep-visual-lab/) · TEP Visual Lab · 0.9.2

Simulador educativo de fisiopatología. Representación simplificada, no validada para predicción clínica ni decisiones asistenciales.

El panel de pulso sincroniza la onda arterial ilustrativa con el latido exterior. Compara frecuencia, presión sistémica y gasto frente al basal. La velocidad y la amplitud carecen de escala clínica. El eje corto permanece fijo en diástole temprana para comparar el septo (M06, M09–M13).

## Para una sesión clínica

1. Abre **Corazón** y elige **Compensación**. Sigue la rama pulmonar ampliada.
2. Pulsa **Eje corto** y **Comparar reservas**. A igual poscarga y con el mismo émbolo ilustrativo, compara el tabique y la cavidad izquierda.
3. En **Disfunción del VD**, discute por qué la presión arterial puede mantenerse al principio. **Shock posible** ilustra una trayectoria adicional, elegida explícitamente o al final de la guía.
4. Abre las fuentes por mecanismo y comprueba los límites de la representación.

Arrastra o usa los botones de giro y zoom. **Centrar** recupera los renders de detalle con todas las capas activas. Tabulador y Entrar o espacio manejan los controles. Las flechas horizontales cambian el escenario. La pausa detiene el ciclo, el flujo y el avance automático. Con movimiento reducido se inicia en pausa. Sin WebGL se conservan las imágenes, el zoom, los escenarios, el flujo, las referencias y la comparación.

## Desarrollo y uso local

Probado en Windows con Node 24, Python 3.11 y Chrome. Vite 7.3.1, TypeScript 5.9.3 y Three.js 0.185.0 están fijados en package-lock.json. No requiere claves, cuentas de usuario, servicios de datos ni API clínicas.

```sh
npm ci
npm run dev
npm test
npm run build
python inicio.py
```

Tras compilar también se puede abrir **Iniciar.cmd** con Python 3 en PATH. Solo sirve dist en 127.0.0.1 con un puerto libre. La versión empaquetada admite el mismo lanzador junto al index.html compilado. Cierra la consola para terminar. Si usas otro servidor estático, sirve dist por HTTP. La copia de GitHub Pages está en docs con rutas relativas y .nojekyll. Para actualizarla, sustituye el contenido de docs por el de dist y conserva .nojekyll.

Pruebas de integración opcionales en Windows con Chrome instalado, después de compilar y de instalar Playwright para Python en un entorno aislado.

```sh
python -m pip install playwright
python tests/browser.py
```

Las capturas y resultados se guardan en reports, fuera del repositorio. La prueba de rendimiento estima la frecuencia de presentación en 36 giros con requestAnimationFrame. No mide tiempo de GPU aislado.

## Arquitectura y supuestos

- src/model.ts define seis combinaciones de poscarga y reserva. La rama de shock requiere una selección adicional. No se introducen datos personales o de pacientes.
- src/scenes.ts contiene los cuatro ejemplos y la guía. src/evidence.json vincula los mecanismos M01 a M14 con bibliografía y localizadores. Las referencias externas solo se abren a petición.
- src/engine.ts carga las mallas GLB e ilumina y gira el modelo. src/panel.ts coordina las vistas, los fotogramas de Blender, la pausa y el esquema arterial. src/main.ts gestiona interacción, navegación y comparación.
- tests/model.test.mjs y tests/browser.py comprueban el modelo y la interfaz por separado.

| Cambio visible | Justificación docente | Límite |
| --- | --- | --- |
| Émbolo y bifurcación ampliada | Trayecto venoso y obstrucción arterial, M01–M03 | Una rama sintética y un tamaño de émbolo fijo. El esquema está separado de la anatomía 3D. |
| Aumento de resistencia y de poscarga | Obstrucción, vasoconstricción, distensibilidad y carga pulsátil, M03–M05 | En estos ejemplos ambas aumentan juntas. No se calcula la presión pulmonar ni se equiparan resistencia, carga anatómica y gravedad. |
| Flujo mantenido o reducido y dilatación del VD | Compensación, reserva y tensión parietal, M06–M08 | La frecuencia, la velocidad de los puntos y la deformación son ilustrativas. Una reserva conservada no garantiza compensación. |
| Cambio de forma del VI y del septo | Interdependencia ventricular y menor retorno pulmonar, M09–M11 | Tres cortes de referencia comparables en diástole temprana. Transición gráfica entre estados, sin medidas de volumen. |
| Menor gasto e hipoperfusión | M11–M14 | Desenlace posible. No hay umbrales, cálculo de mortalidad, clasificación de guías ni recomendaciones terapéuticas. |

El exterior frontal usa dos ciclos de 18 imágenes generadas con Blender Cycles y cámara fija. Los cortes de detalle son renders de la misma producción. Girar activa una malla optimizada con materiales simplificados y movimiento de la pared libre ilustrativo. Los cortes 3D son tres geometrías discretas. El corte intermedio se generó en Blender con el campo anatómico original del proyecto (M06 a M09). Ilustra dilatación compensada con poscarga elevada. En shock se mantiene el fallo y la dilatación con ambas reservas previas. La animación exterior distingue solo dos tamaños. El árbol vascular es parcial y las estructuras seccionadas no constituyen una reconstrucción clínica ni un atlas para medir. No se simula dinámica de fluidos ni la evolución individual.

## Autoría y licencias

Víctor Manuel Martínez Castilla · TEP Visual Lab. Proyecto docente con asistencia de IA. La aplicación es una versión de demostración educativa, sin validación clínica independiente.

- Anatomía sintética propia. Exterior, coronarias, grandes vasos y ciclos derivados de las escenas S04 y S05 de TEP Visual Lab 0.5. Cortes GLB de la versión 0.3 y renders BASE y S06 de 0.5. Conversión, simplificación de mallas y materiales por vértice para navegador en 0.9.1. Portada gráfica propia de 0.8. No se incluyen vídeos de terceros, material de pacientes, voces ni fuentes tipográficas.
- Three.js y GLTFLoader, licencia MIT en [THREE-LICENSE.txt](public/THREE-LICENSE.txt). Vite y TypeScript son herramientas de construcción con licencias MIT y Apache 2.0, respectivamente. Versiones y dependencias en el archivo de bloqueo.
- La bibliografía pertenece a sus autores. Solo se enlazan las fuentes. No se otorga una licencia adicional sobre el código o la anatomía propios.


