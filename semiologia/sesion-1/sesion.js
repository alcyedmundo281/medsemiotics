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

/** Ejercicio de opción única: pinta las filas y devuelve cómo comprobarlas. */
function ejercicio(contenedor, nombre, opciones, items) {
  const raiz = document.getElementById(contenedor);
  items.forEach(([texto], i) => {
    const fila = document.createElement('div');
    fila.className = 'choice-row';
    fila.id = `${nombre}-${i}`;
    const enunciado = document.createElement('p');
    enunciado.textContent = texto;
    const opts = document.createElement('div');
    opts.className = 'opts';
    opciones.forEach(([valor, etiqueta]) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.textContent = etiqueta;
      boton.dataset.valor = valor;
      boton.setAttribute('aria-pressed', 'false');
      boton.addEventListener('click', () => {
        [...opts.children].forEach((otro) =>
          otro.setAttribute('aria-pressed', String(otro === boton)),
        );
        fila.classList.remove('ok', 'ko');
        // La puntuación anterior ya no describe lo elegido, y se descarga.
        document.getElementById(`${nombre}Feedback`).textContent = '';
      });
      opts.append(boton);
    });
    fila.append(enunciado, opts);
    raiz.append(fila);
  });
  return function comprobar(salida) {
    let aciertos = 0;
    let sinResponder = 0;
    items.forEach(([, correcta], i) => {
      const fila = document.getElementById(`${nombre}-${i}`);
      const elegida = fila.querySelector('[aria-pressed="true"]');
      fila.classList.remove('ok', 'ko');
      if (!elegida) {
        sinResponder += 1;
        return;
      }
      const bien = elegida.dataset.valor === correcta;
      fila.classList.add(bien ? 'ok' : 'ko');
      if (bien) {
        aciertos += 1;
      }
    });
    const mensaje = document.getElementById(salida);
    if (sinResponder) {
      mensaje.textContent = `Faltan ${sinResponder} por responder. De las respondidas, ${aciertos} correctas.`;
    } else if (aciertos === items.length) {
      mensaje.textContent = `${aciertos} de ${items.length}. Explica en voz alta el criterio que usaste: ahí está el aprendizaje, no en el acierto.`;
    } else {
      mensaje.textContent = `${aciertos} de ${items.length}. Las marcadas en rojo son las que conviene volver a razonar.`;
    }
    return aciertos;
  };
}

const itemsCuello = [
  [
    'Se colapsa al comprimir con suavidad por encima de la clavícula',
    'yugular',
  ],
  ['Se palpa con facilidad y no cambia con la postura', 'carotida'],
  ['Desciende cuando sientas al paciente', 'yugular'],
  ['Onda única y brusca, sincrónica con la sístole', 'carotida'],
  ['Dos ondulaciones por latido que se ven pero no se palpan', 'yugular'],
  [
    'Su altura se mantiene elevada al comprimir el hipocondrio derecho',
    'yugular',
  ],
];
const comprobarCuello = ejercicio(
  'cuelloQuiz',
  'cuello',
  [
    ['yugular', 'Yugular'],
    ['carotida', 'Carótida'],
  ],
  itemsCuello,
);
document
  .getElementById('checkCuello')
  .addEventListener('click', () => comprobarCuello('cuelloFeedback'));

const soplos = [
  'Estenosis aórtica',
  'Miocardiopatía hipertrófica obstructiva',
  'Insuficiencia mitral',
  'Prolapso mitral',
];
const maniobras = {
  valsalva: {
    titulo: 'Valsalva (baja el retorno venoso)',
    nota: 'La fase de esfuerzo reduce la precarga: casi todos los soplos bajan. El que sube señala una obstrucción que depende del tamaño de la cavidad.',
    efectos: [
      ['Disminuye', 'Menos volumen atraviesa la válvula estrecha'],
      [
        'Aumenta',
        'El ventrículo se vacía más y la obstrucción dinámica empeora',
      ],
      ['Disminuye', 'Menos volumen para regurgitar'],
      [
        'El clic se adelanta y el soplo se alarga',
        'El ventrículo más pequeño deja prolapsar antes el velo',
      ],
    ],
  },
  cuclillas: {
    titulo: 'Ponerse en cuclillas (sube retorno y poscarga)',
    nota: 'Lo contrario de Valsalva, y por eso es la pareja útil: encadenar las dos separa la miocardiopatía hipertrófica del resto.',
    efectos: [
      ['Aumenta', 'Más volumen por unidad de tiempo a través de la válvula'],
      ['Disminuye', 'La cavidad se llena y la obstrucción cede'],
      ['Aumenta', 'Más poscarga empuja más sangre hacia la aurícula'],
      [
        'El clic se retrasa y el soplo se acorta',
        'El ventrículo mayor retrasa el prolapso',
      ],
    ],
  },
  handgrip: {
    titulo: 'Puño cerrado sostenido (sube la poscarga)',
    nota: 'Aumenta la resistencia de salida: crecen los soplos que van hacia una cavidad de baja presión, no los que cruzan una válvula estrecha.',
    efectos: [
      [
        'Disminuye o no cambia',
        'El gradiente a través de la válvula no mejora',
      ],
      ['Disminuye', 'Mayor poscarga mantiene abierta la vía de salida'],
      ['Aumenta', 'Cuesta más salir a la aorta y se regurgita más'],
      [
        'Suele disminuir',
        'El mayor volumen ventricular retrasa el clic y acorta el soplo del prolapso',
      ],
    ],
  },
};
const cuerpoManiobra = document.getElementById('maniobraBody');
function pintarManiobra(clave) {
  const maniobra = maniobras[clave];
  document.getElementById('maniobraCol').textContent = maniobra.titulo;
  document.getElementById('maniobraNota').textContent = maniobra.nota;
  cuerpoManiobra.replaceChildren();
  soplos.forEach((soplo, i) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = soplo;
    const efecto = document.createElement('td');
    efecto.textContent = maniobra.efectos[i][0];
    efecto.className = maniobra.efectos[i][0].startsWith('Aumenta')
      ? 'yes'
      : '';
    const porque = document.createElement('td');
    porque.textContent = maniobra.efectos[i][1];
    tr.append(th, efecto, porque);
    cuerpoManiobra.append(tr);
  });
}
document.querySelectorAll('[data-maniobra]').forEach((btn) =>
  btn.addEventListener('click', () => {
    document
      .querySelectorAll('[data-maniobra]')
      .forEach((otro) =>
        otro.setAttribute('aria-pressed', String(otro === btn)),
      );
    pintarManiobra(btn.dataset.maniobra);
  }),
);

const itemsPocus = [
  ['Presión venosa yugular elevada que quieres contrastar por otra vía', 'vci'],
  [
    '¿El ventrículo derecho se ha vuelto tan grande como el izquierdo?',
    'apical',
  ],
  [
    'Choque de la punta desplazado y soplo aórtico: quieres ver a la vez ventrículo izquierdo, mitral y raíz aórtica',
    'largo',
  ],
  [
    'Levantamiento paraesternal: ¿el tabique está aplanado y el ventrículo izquierdo tiene forma de «D»?',
    'corto',
  ],
];
const comprobarPocus = ejercicio(
  'pocusQuiz',
  'pocus',
  [
    ['largo', 'Eje largo'],
    ['corto', 'Eje corto'],
    ['apical', 'Apical 4C'],
    ['vci', 'Subxifoidea y VCI'],
  ],
  itemsPocus,
);
document
  .getElementById('checkPocus')
  .addEventListener('click', () => comprobarPocus('pocusFeedback'));

const itemsCadena = [
  ['Reflujo hepatoyugular', 'signo'],
  ['Angina de pecho', 'sindrome'],
  ['Ondas «a» gigantes en el pulso venoso', 'signo'],
  ['Taponamiento pericárdico', 'sindrome'],
  ['Roce pericárdico', 'signo'],
  ['Insuficiencia cardiaca congestiva', 'sindrome'],
  ['Pulso en meseta (parvus et tardus)', 'signo'],
  ['Edema pulmonar', 'sindrome'],
];
const comprobarCadena = ejercicio(
  'cadenaQuiz',
  'cadena',
  [
    ['signo', 'Signo'],
    ['sindrome', 'Síndrome'],
  ],
  itemsCadena,
);
document
  .getElementById('checkCadena')
  .addEventListener('click', () => comprobarCadena('cadenaFeedback'));

const respuestas = {
  'respuesta-anamnesis': 'Preguntas de la anamnesis y sus hipótesis',
  'respuesta-palpacion': 'Qué esperaba palpar y por qué',
  'respuesta-cadena': 'La cadena del caso',
  'respuesta-salida': 'Ticket de salida',
};
document.getElementById('downloadAnswers').addEventListener('click', () => {
  const texto = [
    'Semiología y Fisiopatología II | Sesión 1 · Aproximación al paciente cardiovascular',
    ...Object.entries(respuestas).map(
      ([id, titulo]) =>
        `${titulo}\n${document.getElementById(id).value.trim() || '(Sin responder)'}`,
    ),
    'Ejercicios',
    [
      `Yugular o carótida: ${document.getElementById('cuelloFeedback').textContent || '(Sin comprobar)'}`,
      `Ventana de insonación: ${document.getElementById('pocusFeedback').textContent || '(Sin comprobar)'}`,
      `Signo o síndrome: ${document.getElementById('cadenaFeedback').textContent || '(Sin comprobar)'}`,
    ].join('\n'),
  ].join('\n\n');
  const url = URL.createObjectURL(
    new Blob([texto], { type: 'text/plain;charset=utf-8' }),
  );
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'semiologia-ii-sesion-1-respuestas.txt';
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.getElementById('downloadStatus').textContent =
    'Se generó el archivo con tus respuestas. Puedes adjuntarlo en la tarea que indique tu docente.';
});
