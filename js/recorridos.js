/* Recorridos: módulos en orden para responder una pregunta concreta. La portada muestra los que tienen al menos tres módulos en este laboratorio;
   al entrar por uno, «Anterior» y «Siguiente» siguen su orden (#coagulacion;recorrido=potable).
   Para el recorrido de una clase, agrega una línea: [id, nombre, de qué trata, módulos]. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {});
  const L = (QUIM.RECORRIDOS = [
    ['potable', 'Del río a la llave', 'Medir el agua cruda, quitarle la turbiedad, desinfectarla y entregarla sin que corroa ni incruste.', ['calidad', 'alcalinidad', 'coagulacion', 'cloro', 'dureza']],
    ['vertimiento', 'Un vertimiento en el río', 'Cuánto oxígeno pide el agua residual, cuánto aguanta el río y cómo se le ayuda.', ['dqo', 'oxigeno', 'nitrogeno', 'laguna', 'aeracion']],
    ['pozo', 'Agua de pozo', 'De dónde salen la dureza, el hierro y la sal, y cómo se quitan.', ['lluvia', 'hidroquimica', 'dureza', 'intercambio', 'hierro', 'osmosis']],
    ['analisis', 'Un análisis bien hecho', 'Del patrón pesado en la balanza al resultado con su incertidumbre.', ['materia', 'preparacion', 'volumetria', 'alcalinidad', 'beer', 'calidad']],
    ['agua', 'Por qué el agua es distinta', 'De la molécula a un lago que se congela solo por encima.', ['composicion', 'moleculas', 'fuerzas', 'anomalias', 'fases']],
    ['ph', 'El pH, de cero a la planta', 'Del ácido en agua pura al agua natural, que se resiste a cambiar.', ['acidobase', 'titulacion', 'amortiguadores', 'carbonatos', 'coagulacion']],
    ['precipitar', 'Disolver y precipitar', 'Cuánta sal cabe, cuándo sale el sólido y cómo se usa para quitar metales.', ['soluciones', 'cristalizacion', 'ksp', 'acuoso', 'metales']],
    ['electrones', 'Electrones que se mueven', 'Quién los entrega y quién los recibe, de una pila a un filtro de hierro.', ['redox', 'pilas', 'pourbaix', 'hierro']],
  ]);
  /** El recorrido con los módulos que trae este laboratorio: { id, t, d, l }, o null si no existe o quedan menos de tres. */
  QUIM.recorrido = (id) => { const x = L.find((r) => r[0] === id), l = x ? x[3].map((i) => QUIM.MODULOS.find((m) => m.id === i)).filter(Boolean) : []; return l.length >= 3 ? { id, t: x[1], d: x[2], l } : null; };
  QUIM.recorridos = () => L.map((x) => QUIM.recorrido(x[0])).filter(Boolean);
})(globalThis);
