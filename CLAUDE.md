# Laboratorio de química general y del agua

Laboratorio virtual de química general y del agua, para el curso de Andrés en la USM. Andrés no es
programador: explícale los cambios en español y sin jerga.

- Antes de cambiar algo, lee `.specify/memory/constitution.md` y `specs/001-laboratorio-quimica/plan.md`.
  Los comportamientos nuevos pasan por Spec Kit (`/speckit-specify` y las que siguen), en su propia carpeta
  de `specs/`.
- `npm test` revisa el motor, los módulos, los documentos y la página en un navegador. Debe pasar antes de
  subir a `main`, porque subir a `main` publica.
- Cada requisito `FR-xxx` de la especificación tiene al menos una prueba que lo nombra.
- Si cambias algo de `js/`, `css/` o `lib/`, corre `node pruebas/version.js` antes de subir.
- Para agregar un tema o poner al día la plantilla, usa la skill `simulador-quimica-agua`. Su `--actualizar`
  reescribe el README: después vuelve a poner la sección "Cómo se desarrolla".
- Qué debe traer un módulo está en `specs/001-laboratorio-quimica/contracts/modulo.md`.

| Dónde | Qué hay |
| --- | --- |
| `js/quimica.js`, `js/fisicoquimica.js`, `js/agua.js` | El motor: solo cuentas |
| `js/datos.js` | Datos, límites de la norma y bibliografía |
| `js/modulos/` | Un archivo por tema |
| `js/verificacion.js` | Valores de referencia |
| `js/simulacro.js`, `js/estudio.js` | Examen, preguntas, guías y avance |
| `js/app.js`, `js/paginas.js` | La página y sus herramientas |
| `pruebas/motor.test.js` | El motor y los módulos con valores al azar |
| `pruebas/especificacion.test.js` | Un requisito por prueba, y que los documentos digan la verdad |
| `pruebas/navegador.test.js` | Lo que solo se ve en un navegador |
