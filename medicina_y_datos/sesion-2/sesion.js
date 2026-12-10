const muestra = [
  ['CH-001', 68, 'Masculino', 'Rural', 'Sí', 'No', 'No'],
  ['CH-002', 45, 'Femenino', 'Rural', 'No', 'Sí', 'Sí'],
  ['CH-003', 22, 'Masculino', 'Urbano', 'No', 'No', 'Sí'],
  ['CH-004', 58, 'Femenino', 'Urbano', 'Sí', 'Sí', 'Sí'],
  ['CH-005', 71, 'Masculino', 'Rural', 'Sí', 'No', 'Sí'],
  ['CH-006', 34, 'Femenino', 'Urbano', 'No', 'No', 'No'],
  ['CH-007', 52, 'Femenino', 'Rural', 'Sí', 'Sí', 'No'],
  ['CH-008', 19, 'Femenino', 'Urbano', 'No', 'No', 'Sí'],
  ['CH-009', 61, 'Masculino', 'Urbano', 'Sí', 'Sí', 'Sí'],
  ['CH-010', 28, 'Masculino', 'Rural', 'No', 'No', 'No'],
  ['CH-011', 55, 'Femenino', 'Urbano', 'No', 'Sí', 'Sí'],
  ['CH-012', 75, 'Masculino', 'Rural', 'Sí', 'No', 'No'],
  ['CH-013', 49, 'Masculino', 'Urbano', 'Sí', 'No', 'Sí'],
  ['CH-014', 63, 'Femenino', 'Rural', 'Sí', 'Sí', 'Sí'],
  ['CH-015', 25, 'Femenino', 'Urbano', 'No', 'No', 'Sí'],
  ['CH-016', 59, 'Masculino', 'Rural', 'Sí', 'No', 'Sí'],
  ['CH-017', 42, 'Masculino', 'Urbano', 'No', 'No', 'No'],
  ['CH-018', 66, 'Femenino', 'Rural', 'Sí', 'No', 'No'],
  ['CH-019', 31, 'Femenino', 'Urbano', 'No', 'No', 'Sí'],
  ['CH-020', 70, 'Masculino', 'Rural', 'Sí', 'Sí', 'No'],
];

const tabs = [...document.querySelectorAll('[data-panel]')];
tabs.forEach((tab) =>
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    document
      .querySelectorAll('.panel')
      .forEach((p) => p.classList.toggle('active', p.id === tab.dataset.panel));
  }),
);
tabs.forEach((tab) => {
  tab.id = `tab-${tab.dataset.panel}`;
  tab.setAttribute('aria-controls', tab.dataset.panel);
  document
    .getElementById(tab.dataset.panel)
    .setAttribute('aria-labelledby', tab.id);
});
document.querySelectorAll('[data-answer]').forEach((btn) => {
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const open = document
      .getElementById(btn.dataset.answer)
      .classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
});

const tipos = [
  ['identificador', 'Identificador o etiqueta'],
  ['nominal', 'Cualitativa nominal'],
  ['dicotomica', 'Cualitativa dicotómica'],
  ['ordinal', 'Cualitativa ordinal'],
  ['discreta', 'Cuantitativa discreta'],
  ['continua', 'Cuantitativa continua'],
];
const columnas = [
  ['ID_Paciente', 'CH-001', ['identificador']],
  ['Edad', '68', ['continua', 'discreta']],
  ['Género', 'Masculino', ['dicotomica', 'nominal']],
  ['Hipertensión', 'Sí', ['dicotomica', 'nominal']],
  ['Diabetes', 'No', ['dicotomica', 'nominal']],
  ['Obesidad', 'No', ['dicotomica', 'nominal']],
  ['Zona', 'Rural', ['dicotomica', 'nominal']],
];
const varGrid = document.getElementById('varGrid');
columnas.forEach(([nombre, ejemplo], i) => {
  const label = document.createElement('label');
  label.htmlFor = `var-${i}`;
  label.innerHTML = `<code>${nombre}</code> <span class="muted">ejemplo: ${ejemplo}</span>`;
  const select = document.createElement('select');
  select.id = `var-${i}`;
  select.name = `var-${i}`;
  const vacia = document.createElement('option');
  vacia.value = '';
  vacia.textContent = 'Elige el tipo';
  select.append(vacia);
  tipos.forEach(([valor, texto]) => {
    const opcion = document.createElement('option');
    opcion.value = valor;
    opcion.textContent = texto;
    select.append(opcion);
  });
  label.append(select);
  varGrid.append(label);
});
document.getElementById('checkVars').addEventListener('click', () => {
  const mensaje = document.getElementById('varFeedback');
  const sinResponder = columnas.filter(
    (_, i) => document.getElementById(`var-${i}`).value === '',
  );
  if (sinResponder.length) {
    mensaje.textContent = 'Clasifica las siete columnas antes de comprobar.';
    return;
  }
  const revisar = columnas.filter(
    ([, , validos], i) =>
      !validos.includes(document.getElementById(`var-${i}`).value),
  );
  mensaje.textContent = revisar.length
    ? `Revisa ${revisar.map(([nombre]) => nombre).join(', ')}. Pregúntate si el valor admite orden, si admite distancia y si solo sirve para identificar.`
    : 'Las siete coinciden. Di ahora qué estadístico resume Edad y cuál resume Hipertensión, y por qué no es el mismo.';
});

const tidyWrap = document.getElementById('tidyWrap');
const toggleTidy = document.getElementById('toggleTidy');
toggleTidy.addEventListener('click', () => {
  const visible = tidyWrap.hidden;
  tidyWrap.hidden = !visible;
  toggleTidy.setAttribute('aria-pressed', String(visible));
  toggleTidy.textContent = visible
    ? 'Ocultar la versión ordenada'
    : 'Ver la versión ordenada';
});

const pacientes = [
  ['CH-001', 'Sí'],
  ['CH-002', 'No'],
  ['CH-003', 'No'],
  ['CH-004', 'Sí'],
];
const consultas = [
  ['C1', 'CH-001'],
  ['C2', 'CH-001'],
  ['C3', 'CH-002'],
  ['C4', 'CH-003'],
  ['C5', 'CH-003'],
  ['C6', 'CH-003'],
];
const joinWrap = document.getElementById('joinWrap');
const joinBody = document.getElementById('joinBody');
const joinExplain = document.getElementById('joinExplain');
function unir(tipo) {
  const filas = [];
  pacientes.forEach(([id, hta]) => {
    const propias = consultas.filter(([, paciente]) => paciente === id);
    if (propias.length) {
      propias.forEach(([consulta]) => filas.push([id, hta, consulta]));
    } else if (tipo === 'izquierda') {
      filas.push([id, hta, '—']);
    }
  });
  joinBody.replaceChildren();
  filas.forEach((fila) => {
    const tr = document.createElement('tr');
    fila.forEach((valor) => {
      const td = document.createElement('td');
      td.textContent = valor;
      tr.append(td);
    });
    joinBody.append(tr);
  });
  joinWrap.hidden = false;
  joinExplain.textContent =
    tipo === 'interna'
      ? '6 filas y 3 pacientes. CH-001 aparece dos veces y CH-003 tres: lo que cuentas son consultas. CH-004 no aparece en ninguna fila.'
      : '7 filas y 4 pacientes. CH-004 se conserva con la consulta vacía: la unión deja ver a quien nunca consultó.';
}
document
  .querySelectorAll('[data-join]')
  .forEach((btn) =>
    btn.addEventListener('click', () => unir(btn.dataset.join)),
  );
document.getElementById('clearJoin').addEventListener('click', () => {
  joinWrap.hidden = true;
  joinExplain.textContent =
    'Antes de unir: ¿cuántas filas crees que tendrá el resultado?';
});

const camposUnion = [
  ['conteo-filas', 6, 'las filas de la unión interna'],
  ['conteo-pacientes', 3, 'los pacientes distintos'],
  ['conteo-fuera', 1, 'los pacientes que quedan fuera'],
  ['conteo-prev', 2, 'las filas con hipertensión'],
];
document.getElementById('checkJoin').addEventListener('click', () => {
  const mensaje = document.getElementById('joinFeedback');
  if (camposUnion.some(([id]) => document.getElementById(id).value === '')) {
    mensaje.textContent = 'Completa los cuatro campos antes de comprobar.';
    return;
  }
  const revisar = camposUnion.filter(
    ([id, esperado]) => Number(document.getElementById(id).value) !== esperado,
  );
  mensaje.textContent = revisar.length
    ? `Revisa ${revisar.map(([, , etiqueta]) => etiqueta).join(', ')}. Recorre la tabla de consultas paciente por paciente.`
    : 'Coinciden: 6 filas, 3 pacientes, 1 fuera y 2 filas con hipertensión. Calcula ahora la proporción de las dos maneras y compara.';
});

const preguntas = [
  [
    '¿Qué proporción de adultos del país declara un diagnóstico de hipertensión?',
    'ensanut',
    'ENSANUT: su diseño muestral y sus pesos permiten estimar al país.',
  ],
  [
    '¿Cómo cambió la creatinina hora a hora durante un ingreso en cuidados críticos?',
    'mimic',
    'MIMIC-IV: es la única con registros de alta frecuencia dentro del ingreso.',
  ],
  [
    '¿Cuántas personas de nuestra muestra docente viven en zona rural?',
    'muestra',
    'La muestra: describirse a sí misma es justo lo que sí permite.',
  ],
  [
    '¿Cuál es la prevalencia de diabetes en la provincia de Chimborazo?',
    'ninguna',
    'Ninguna de las tres: la encuesta estima al país, no a la provincia con la precisión que haría falta, y veinte filas sin diseño muestral no estiman nada. La respuesta honesta es que falta la fuente.',
  ],
];
const opcionesFuente = [
  ['ensanut', 'ENSANUT'],
  ['mimic', 'MIMIC-IV'],
  ['muestra', 'Muestra de Chimborazo'],
  ['ninguna', 'Ninguna de las tres'],
];
const quiz = document.getElementById('sourceQuiz');
preguntas.forEach(([texto], i) => {
  const bloque = document.createElement('div');
  bloque.className = 'exercise';
  const enunciado = document.createElement('p');
  enunciado.textContent = `${i + 1}. ${texto}`;
  bloque.append(enunciado);
  const grupo = document.createElement('div');
  grupo.className = 'actions';
  opcionesFuente.forEach(([valor, etiqueta]) => {
    const opcion = document.createElement('label');
    opcion.style.margin = '0';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = `fuente-${i}`;
    radio.value = valor;
    radio.style.marginRight = '8px';
    opcion.append(radio, document.createTextNode(etiqueta));
    grupo.append(opcion);
  });
  bloque.append(grupo);
  const pista = document.createElement('p');
  pista.className = 'feedback';
  pista.id = `fuente-pista-${i}`;
  bloque.append(pista);
  quiz.append(bloque);
});
const comprobarFuentes = document.createElement('button');
comprobarFuentes.textContent = 'Comprobar las cuatro';
comprobarFuentes.addEventListener('click', () => {
  let aciertos = 0;
  preguntas.forEach(([, correcta, explicacion], i) => {
    const elegida = document.querySelector(`input[name="fuente-${i}"]:checked`);
    const pista = document.getElementById(`fuente-pista-${i}`);
    if (!elegida) {
      pista.textContent = 'Sin responder.';
      pista.classList.remove('ok');
      return;
    }
    const bien = elegida.value === correcta;
    if (bien) {
      aciertos += 1;
    }
    pista.textContent = bien ? `Correcto. ${explicacion}` : explicacion;
    pista.classList.toggle('ok', bien);
  });
  document.getElementById('sourceFeedback').textContent =
    `${aciertos} de 4. El diseño de la fuente decide la pregunta, no su tamaño.`;
});
quiz.append(comprobarFuentes);

const bandas = [
  ['exacta', (edad) => String(edad)],
  [
    'en decenios',
    (edad) => `${Math.floor(edad / 10) * 10}–${Math.floor(edad / 10) * 10 + 9}`,
  ],
  [
    'en bandas de 20 años',
    (edad) =>
      `${Math.floor(edad / 20) * 20}–${Math.floor(edad / 20) * 20 + 19}`,
  ],
  ['en dos grupos', (edad) => (edad < 50 ? 'menor de 50' : '50 o más')],
];
const qiBody = document.getElementById('qiBody');
const bandaSlider = document.getElementById('banda');
function estadoPrivacidad() {
  const activos = [...document.querySelectorAll('[data-qi]')]
    .filter((b) => b.getAttribute('aria-pressed') === 'true')
    .map((b) => b.dataset.qi);
  const [etiqueta, agrupar] = bandas[Number(bandaSlider.value) - 1];
  const claves = muestra.map((fila) => {
    const partes = [];
    if (activos.includes('Edad')) {
      partes.push(agrupar(fila[1]));
    }
    if (activos.includes('Género')) {
      partes.push(fila[2]);
    }
    if (activos.includes('Zona')) {
      partes.push(fila[3]);
    }
    return partes.join(' · ');
  });
  const tamanos = new Map();
  claves.forEach((clave) => tamanos.set(clave, (tamanos.get(clave) || 0) + 1));
  return { activos, etiqueta, agrupar, claves, tamanos };
}
function pintarPrivacidad() {
  const { activos, etiqueta, agrupar, claves, tamanos } = estadoPrivacidad();
  const grupos = tamanos.size;
  const k = Math.min(...tamanos.values());
  const unicas = claves.filter((clave) => tamanos.get(clave) === 1).length;
  const riesgo = claves.filter((clave) => tamanos.get(clave) < 3).length;
  document.getElementById('bandaLabel').textContent = etiqueta;
  document.getElementById('mGrupos').textContent = String(grupos);
  document.getElementById('mK').textContent = String(k);
  document.getElementById('mUnicas').textContent = String(unicas);
  document.getElementById('mRiesgo').textContent = String(riesgo);
  const conocidos = activos
    .map((dato) => (dato === 'Edad' ? `edad ${etiqueta}` : dato.toLowerCase()))
    .join(', ');
  document.getElementById('qiExplain').textContent = activos.length
    ? `Con ${conocidos} como datos conocidos, la muestra se parte en ${grupos} combinaciones. La más pequeña agrupa a ${k} ${k === 1 ? 'persona' : 'personas'} y ${unicas} ${unicas === 1 ? 'fila queda sola' : 'filas quedan solas'}.`
    : 'Sin ningún dato externo las 20 filas son indistinguibles entre sí: el único grupo es la muestra completa.';
  qiBody.replaceChildren();
  muestra.forEach((fila, i) => {
    const tr = document.createElement('tr');
    const sola = tamanos.get(claves[i]) === 1 && activos.length > 0;
    tr.className = sola ? 'unique' : '';
    const edad = activos.includes('Edad') ? agrupar(fila[1]) : '—';
    const genero = activos.includes('Género') ? fila[2] : '—';
    const zona = activos.includes('Zona') ? fila[3] : '—';
    [fila[0], edad, genero, zona, fila[4], fila[5], fila[6]].forEach(
      (valor) => {
        const td = document.createElement('td');
        td.textContent = valor;
        tr.append(td);
      },
    );
    qiBody.append(tr);
  });
}
document.querySelectorAll('[data-qi]').forEach((btn) =>
  btn.addEventListener('click', () => {
    btn.setAttribute(
      'aria-pressed',
      String(btn.getAttribute('aria-pressed') !== 'true'),
    );
    pintarPrivacidad();
  }),
);
bandaSlider.addEventListener('input', pintarPrivacidad);
pintarPrivacidad();

const respuestas = {
  'respuesta-caso': 'Qué es una fila y qué falta',
  'respuesta-orden': 'La corrección prioritaria',
  'respuesta-privacidad': 'Variable que agruparía antes de compartir',
  'respuesta-salida': 'Tres frases de salida',
};
document.getElementById('downloadAnswers').addEventListener('click', () => {
  const { activos, etiqueta, claves, tamanos } = estadoPrivacidad();
  const unicas = claves.filter((clave) => tamanos.get(clave) === 1).length;
  const texto = [
    'Medicina y Ciencia | Sesión 2 · De la fila al dato clínico',
    ...Object.entries(respuestas).map(
      ([id, titulo]) =>
        `${titulo}\n${document.getElementById(id).value.trim() || '(Sin responder)'}`,
    ),
    'Conteos de la unión',
    camposUnion
      .map(
        ([id, , etiquetaCampo]) =>
          `${etiquetaCampo}: ${document.getElementById(id).value || '(Sin responder)'}`,
      )
      .join('\n'),
    'Ejercicio de reidentificación',
    `Datos conocidos: ${activos.length ? activos.join(', ') : 'ninguno'} · edad ${etiqueta} · filas únicas: ${unicas} de 20`,
  ].join('\n\n');
  const url = URL.createObjectURL(
    new Blob([texto], { type: 'text/plain;charset=utf-8' }),
  );
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'medicina-ciencia-sesion-2-respuestas.txt';
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.getElementById('downloadStatus').textContent =
    'Se generó el archivo con tus respuestas. Puedes adjuntarlo en la tarea que indique tu docente.';
});
