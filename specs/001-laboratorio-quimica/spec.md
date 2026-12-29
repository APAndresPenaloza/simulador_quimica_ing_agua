# Feature Specification: Laboratorio de química general y del agua

**Feature Branch**: `001-laboratorio-quimica`

**Created**: 2026-12-29

**Status**: Publicado

**Input**: User description: "actualiza todos los repositorios que hemos creado usando spec kit github […]
para que suba todo nuevamente sin que sea vide code". El laboratorio ya estaba publicado. Esta
especificación recoge lo que hace hoy, tomado de su código, su README y sus pruebas, y es el punto de
partida de cualquier cambio.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entender un tema moviendo sus valores (Priority: P1)

Elijo un tema del curso, cambio sus valores y veo qué pasa: la escena en 3D, los resultados con sus
unidades, si cumple los criterios, las ecuaciones con mis números puestos y la gráfica.

**Why this priority**: es la razón de ser del laboratorio. Lo demás se apoya en esto.

**Independent Test**: abrir *pH y titulación*, elegir un caso de ejemplo, mover un control y comparar el
resultado con una cuenta a mano.

**Acceptance Scenarios**:

1. **Given** un módulo abierto, **When** elijo un caso de ejemplo, **Then** cambian los controles, los
   resultados, las ecuaciones y la gráfica.
2. **Given** unos valores que no tienen solución, **When** los pongo, **Then** el laboratorio explica en
   español qué corregir, en lugar de mostrar un resultado roto.
3. **Given** un caso que me sirve, **When** copio su enlace y otra persona lo abre, **Then** ve el mismo
   módulo con los mismos valores.

---

### User Story 2 - Practicar y saber si voy bien (Priority: P1)

Después de entender el tema, sigo un problema resuelto paso a paso, resuelvo retos con números distintos
cada vez y respondo preguntas de teoría que me explican la respuesta.

**Why this priority**: ver no es aprender. Aquí el estudiante descubre qué no sabe todavía.

**Independent Test**: resolver un reto a mano, escribir la respuesta con coma y con punto, y ver que las dos
se aceptan.

**Acceptance Scenarios**:

1. **Given** un reto, **When** escribo la respuesta correcta con coma, con punto o en notación científica, **Then**
   se acepta.
2. **Given** un reto, **When** me equivoco, **Then** veo la respuesta y cómo se llega a ella.
3. **Given** una pregunta de teoría, **When** elijo una opción, **Then** me dice si es correcta y por qué.

---

### User Story 3 - Presentar un simulacro por seguimiento (Priority: P1)

Antes de un seguimiento presento un examen de práctica con los temas de sus dos unidades, con tiempo, nota
sobre 5,0 y solución. Con un código, todo un grupo recibe el mismo examen.

**Why this priority**: es como el estudiante sabe si está listo para el seguimiento.

**Independent Test**: armar dos veces el mismo examen con el código 2026 y calificarlo una vez con todas las
respuestas correctas y otra en blanco.

**Acceptance Scenarios**:

1. **Given** el seguimiento 2, **When** armo un simulacro, **Then** todas las preguntas son de las unidades
   3 y 4 y ninguna se repite.
2. **Given** el mismo código en dos equipos, **When** armamos el simulacro, **Then** los dos vemos las
   mismas preguntas con los mismos números.
3. **Given** un simulacro terminado, **When** lo califico, **Then** veo la nota sobre 5,0, la solución de
   cada pregunta y qué temas repasar.

---

### User Story 4 - Trabajar con mis propias medidas (Priority: P2)

En el laboratorio de la universidad uso la guía del módulo, escribo lo que medí y la hoja me da el cálculo.
En casa uso las calculadoras para masa molar, balanceo, diluciones, pH o dosis.

**Why this priority**: convierte el laboratorio virtual en una ayuda para el de verdad.

**Independent Test**: abrir la guía de *Volumetría*, cambiar un volumen y comparar el resultado con una
cuenta a mano.

**Acceptance Scenarios**:

1. **Given** una guía, **When** escribo mis medidas, **Then** la hoja calcula el resultado con sus unidades.
2. **Given** un campo vacío o mal escrito, **When** calculo, **Then** me dice cuál es, por su nombre.
3. **Given** una ecuación sin balancear, **When** la escribo en la calculadora, **Then** la balancea
   conservando átomos y carga.

---

### User Story 5 - Confiar en los números (Priority: P2)

Como estudiante o docente, quiero saber de dónde sale cada número y qué simplifica el modelo antes de usarlo
en un trabajo.

**Why this priority**: sin esto, el laboratorio no se puede citar ni defender ante un profesor.

**Independent Test**: abrir *Verificación* y *Referencias*, y comparar un valor con su fuente.

**Acceptance Scenarios**:

1. **Given** la página de verificación, **When** la abro, **Then** el laboratorio repite sus cálculos y los
   compara, uno por uno, con valores de fuera que dicen de dónde salen.
2. **Given** la teoría de un módulo, **When** la leo, **Then** encuentro sus supuestos y sus fuentes en APA 7.

---

### User Story 6 - Tenerlo a mano en cualquier parte (Priority: P2)

Lo abro en el celular, en un salón sin internet o desde una copia en una memoria, y sigue donde lo dejé.

**Why this priority**: no todos los salones tienen buena conexión ni todos los estudiantes tienen
computador.

**Independent Test**: abrir una copia descargada con doble clic, y abrir la página publicada, quitar la
conexión y volver a abrirla.

**Acceptance Scenarios**:

1. **Given** una copia descargada, **When** abro `index.html`, **Then** funciona completo.
2. **Given** que ya entré una vez a la página publicada, **When** vuelvo sin conexión, **Then** abre igual.
3. **Given** un celular, **When** recorro los módulos, **Then** nada se sale de la pantalla.
4. **Given** que resolví varios temas, **When** vuelvo otro día en el mismo navegador, **Then** mi avance
   sigue ahí.

### Edge Cases

- Una combinación de valores no tiene solución: se explica qué cambiar (FR-003).
- Alguien escribe "1.200" en un campo que va de 0 a 5: se entiende 1,2; en uno que va de 50 a 2.000, mil
  doscientos (FR-006).
- El equipo no puede mostrar el 3D: se avisa y los cálculos, las gráficas y los retos siguen (FR-016).
- El navegador no deja guardar: el laboratorio funciona, pero no recuerda el avance.
- Alguien entró antes de una actualización: recibe los archivos nuevos completos, no una mezcla (FR-018).
- Una reacción escrita no se puede balancear: se explica por qué, sin inventar coeficientes (FR-020).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada módulo DEBE presentar su idea central, el error más común del tema y controles que
  empiecen en un valor permitido.
- **FR-002**: Cada caso de ejemplo DEBE dar resultados, ecuaciones y gráficas completos, y cambiar lo que se
  ve.
- **FR-003**: Con cualquier combinación de valores permitidos, el módulo DEBE dar un resultado completo o
  explicar en español por qué no se puede calcular.
- **FR-004**: Los cálculos DEBEN coincidir con valores de referencia obtenidos fuera del laboratorio, y cada
  uno DEBE decir de dónde sale.
- **FR-005**: El enlace de un caso DEBE abrir el mismo módulo con los mismos valores.
- **FR-006**: Los campos numéricos DEBEN entender coma o punto decimal, separador de miles y notación
  científica.
- **FR-007**: Cada reto DEBE cambiar sus números y aceptar como correcta la respuesta que muestra en su
  solución.
- **FR-008**: Cada módulo DEBE traer teoría, supuestos, un problema resuelto, preguntas con explicación y
  fuentes que estén en la bibliografía.
- **FR-009**: El simulacro de cada seguimiento DEBE preguntar solo temas de sus dos unidades; la química del
  agua y los temas complementarios van aparte.
- **FR-010**: El simulacro NO DEBE repetir preguntas, y DEBE calificar sobre 5,0 según las respuestas
  correctas.
- **FR-011**: El mismo código DEBE dar el mismo examen a todo el que lo escriba.
- **FR-012**: Las calculadoras, las tablas y el glosario DEBEN responder sin datos vacíos ni rotos.
- **FR-013**: El laboratorio DEBE abrir desde una copia descargada y NO DEBE pedir nada a otros sitios.
- **FR-014**: Publicado, el laboratorio DEBE abrir sin conexión después de la primera visita.
- **FR-015**: El avance y los datos del estudiante DEBEN conservarse en su navegador y NUNCA enviarse.
- **FR-016**: Si el equipo no puede mostrar el 3D, el laboratorio DEBE decirlo y seguir calculando.
- **FR-017**: En un celular, ningún módulo DEBE salirse del ancho de la pantalla.
- **FR-018**: Después de una actualización, nadie DEBE recibir una mezcla de archivos viejos y nuevos.
- **FR-019**: El README DEBE decir las cantidades reales de módulos, preguntas y guías.
- **FR-020**: Toda reacción balanceada DEBE tener los mismos átomos y la misma carga a los dos lados.
- **FR-021**: Los límites de agua potable y los puntajes del IRCA DEBEN ser los de la Resolución 2115 de
  2007 y estar en un solo sitio.
- **FR-022**: Cada guía de laboratorio DEBE traer materiales, seguridad y procedimiento, y su hoja DEBE
  calcular con los datos del estudiante.
- **FR-023**: Cada recorrido DEBE llevar en orden, sin repetir, por temas que existen.

### Key Entities

- **Módulo**: un tema del curso, con su unidad, sus controles, sus casos de ejemplo, su teoría y sus
  preguntas.
- **Reto**: un problema con números al azar, su respuesta, cuánta diferencia se acepta y cómo se resuelve.
- **Simulacro**: un examen armado para un seguimiento, con su código, su tiempo y su nota.
- **Avance**: lo que cada estudiante ha visto y resuelto, guardado en su navegador.
- **Valor de referencia**: un cálculo hecho por fuera, con su fuente, que el laboratorio debe repetir.
- **Guía de laboratorio**: objetivo, materiales, seguridad, pasos, registro y una hoja que calcula.
- **Límite de la norma**: una característica del agua, su valor permitido, su puntaje en el IRCA y su
  artículo.
- **Recorrido**: varios módulos en orden para responder una sola pregunta.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Todos los módulos responden sin un solo resultado roto a 400 combinaciones de valores al azar
  cada uno, además de los extremos de cada control.
- **SC-002**: El 100 % de los valores de referencia coincide.
- **SC-003**: En 300 retos al azar por módulo, la respuesta que muestra la solución siempre se acepta.
- **SC-004**: Dos personas con el mismo código reciben exactamente el mismo examen.
- **SC-005**: Con todas las respuestas correctas la nota es 5,0, y en blanco es 0,0.
- **SC-006**: Ningún módulo se sale de una pantalla de 390 puntos de ancho.

## Assumptions

- Al 29 de diciembre de 2026 el laboratorio tiene 55 módulos: 29 del programa, 21 de química del agua y 5
  complementarios.
- Está pensado para estudiantes de Química General Aplicada, de Ingeniería del Agua, y sus docentes, por su
  cuenta y en clase.
- Es una herramienta de estudio: no reemplaza un análisis de laboratorio ni un diseño de planta.
- Los límites son los de la Resolución 2115 de 2007, vigentes al escribir esto. Si la norma cambia, se
  corrige `js/datos.js`.
- Quedan por fuera las cuentas de usuario, las notas en línea y cualquier servidor propio.
