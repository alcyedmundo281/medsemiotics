const personData = [
  ...Array.from({ length: 10 }, (_, i) => ({ disease: true, positive: i < 8 })),
  ...Array.from({ length: 90 }, (_, i) => ({
    disease: false,
    positive: i < 9,
  })),
];
function showPeople(test = false, onlyPositive = false) {
  for (const [id, disease] of [
    ['diseasePeople', true],
    ['healthyPeople', false],
  ]) {
    const container = document.getElementById(id);
    container.replaceChildren();
    personData
      .filter((p) => p.disease === disease)
      .forEach((p) => {
        const token = document.createElement('span');
        token.className = `person-token ${disease ? 'disease' : 'healthy'}${onlyPositive && !p.positive ? ' filtered' : ''}`;
        token.textContent = test ? (p.positive ? '+' : '−') : '•';
        token.setAttribute(
          'aria-label',
          `${disease ? 'Con enfermedad' : 'Sin enfermedad'}${test ? (p.positive ? ', positivo' : ', negativo') : ''}`,
        );
        container.append(token);
      });
  }
  document.getElementById('peopleStatus').textContent = onlyPositive
    ? '17 positivos. Cuenta los 8 con enfermedad y los 9 sin enfermedad. ¿Qué fracción de positivos tiene la enfermedad?'
    : test
      ? 'Entre 10 con enfermedad, la prueba detecta a 8 y omite a 2. Entre 90 sin enfermedad, marca a 9 como positivos.'
      : 'Predice. ¿Una prueba puede señalar a alguien que está sano?';
}
document
  .getElementById('revealTest')
  .addEventListener('click', () => showPeople(true));
document
  .getElementById('positivesOnly')
  .addEventListener('click', () => showPeople(true, true));
document
  .getElementById('resetPeople')
  .addEventListener('click', () => showPeople());
showPeople();
const tabs = [...document.querySelectorAll('[data-panel]')];
tabs.forEach((tab) =>
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    document
      .querySelectorAll('.panel')
      .forEach((p) => p.classList.toggle('active', p.id === tab.dataset.panel));
  }),
);
document.querySelectorAll('[data-answer]').forEach((btn) => {
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const open = document
      .getElementById(btn.dataset.answer)
      .classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
});
const calculations = {
  sens: {
    cells: ['vp', 'fn'],
    text: 'Sensibilidad = VP / (VP + FN) = 8 / 10 = 80 %. Partimos de las 10 personas con enfermedad.',
  },
  esp: {
    cells: ['fp', 'vn'],
    text: 'Especificidad = VN / (FP + VN) = 81 / 90 = 90 %. Partimos de las 90 personas sin enfermedad.',
  },
  vpp: {
    cells: ['vp', 'fp'],
    text: 'VPP = VP / (VP + FP) = 8 / 17 ≈ 47,1 %. Partimos de los 17 resultados positivos.',
  },
  vpn: {
    cells: ['fn', 'vn'],
    text: 'VPN = VN / (FN + VN) = 81 / 83 ≈ 97,6 %. Partimos de los 83 resultados negativos.',
  },
};
function clearCells() {
  document
    .querySelectorAll('#tableFixed td')
    .forEach((c) => c.classList.remove('highlight'));
}
document.querySelectorAll('[data-metric]').forEach((btn) =>
  btn.addEventListener('click', () => {
    clearCells();
    const c = calculations[btn.dataset.metric];
    c.cells.forEach((id) =>
      document.getElementById(id).classList.add('highlight'),
    );
    document.getElementById('metricExplain').textContent = c.text;
  }),
);
document.getElementById('clearMetric').addEventListener('click', () => {
  clearCells();
  document.getElementById('metricExplain').textContent =
    'Elige una medida después de calcularla con tu pareja.';
});
const slider = document.getElementById('prev');
const fmt = (v, d = 1) =>
  v.toLocaleString('es-EC', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
function update() {
  const p = Number(slider.value) / 100;
  const vp = 100 * p * 0.8,
    fn = 100 * p * 0.2,
    fp = 100 * (1 - p) * 0.1,
    vn = 100 * (1 - p) * 0.9,
    vpp = (100 * vp) / (vp + fp),
    vpn = (100 * vn) / (vn + fn);
  document.getElementById('prevLabel').textContent = slider.value + ' %';
  document.getElementById('vppVal').textContent = fmt(vpp) + ' %';
  document.getElementById('vpnVal').textContent = fmt(vpn) + ' %';
  document.getElementById('tpBar').style.width = vpp + '%';
  document.getElementById('fpBar').style.width = 100 - vpp + '%';
  document.getElementById('tpText').textContent = fmt(vp);
  document.getElementById('fpText').textContent = fmt(fp);
  document.getElementById('counts').textContent =
    `VP ${fmt(vp)} · FP ${fmt(fp)} · FN ${fmt(fn)} · VN ${fmt(vn)}`;
  document.getElementById('natural').textContent =
    `De ${fmt(vp + fp)} positivos, ${fmt(vp)} tienen la enfermedad según la referencia.`;
}
slider.addEventListener('input', update);
document.getElementById('ten').addEventListener('click', () => {
  slider.value = 10;
  update();
});
document.getElementById('forty').addEventListener('click', () => {
  slider.value = 40;
  update();
});
update();

const countFields = [
  ['conteo-vp', 8, 'verdaderos positivos'],
  ['conteo-fp', 9, 'falsos positivos'],
  ['conteo-fn', 2, 'falsos negativos'],
  ['conteo-vn', 81, 'verdaderos negativos'],
];
document.getElementById('checkCounts').addEventListener('click', () => {
  const empty = countFields.some(
    ([id]) => document.getElementById(id).value === '',
  );
  const message = document.getElementById('countFeedback');
  if (empty) {
    message.textContent = 'Completa los cuatro grupos antes de comprobar.';
    return;
  }
  const wrong = countFields.filter(
    ([id, expected]) => Number(document.getElementById(id).value) !== expected,
  );
  message.textContent = wrong.length
    ? `Revisa ${wrong.map(([, , label]) => label).join(', ')}. Vuelve a separar el resultado de la prueba y la enfermedad según la referencia.`
    : 'Los cuatro grupos coinciden. Explica ahora por qué el VPP parte de 17 personas y la sensibilidad parte de 10.';
});
const labels = {
  'respuesta-garganta': 'Odinofagia',
  'respuesta-torax': 'Dolor torácico',
  'respuesta-volumen': 'Diarrea y mareo',
  'respuesta-salida': 'Explicación final',
};
document.getElementById('downloadAnswers').addEventListener('click', () => {
  const answers = Object.entries(labels).map(
    ([id, label]) =>
      `${label}\n${document.getElementById(id).value.trim() || '(Sin responder)'}`,
  );
  const counts = countFields.map(
    ([id, , label]) =>
      `${label}: ${document.getElementById(id).value || '(Sin responder)'}`,
  );
  const text = [
    'Medicina y Ciencia | Sesión 1',
    ...answers,
    'Conteos de la simulación',
    ...counts,
  ].join('\n\n');
  const url = URL.createObjectURL(
    new Blob([text], { type: 'text/plain;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'medicina-ciencia-sesion-1-respuestas.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.getElementById('downloadStatus').textContent =
    'Se generó el archivo con tus respuestas. Puedes adjuntarlo en la tarea que indique tu docente.';
});
tabs.forEach((tab) => {
  tab.id = `tab-${tab.dataset.panel}`;
  tab.setAttribute('aria-controls', tab.dataset.panel);
  document
    .getElementById(tab.dataset.panel)
    .setAttribute('aria-labelledby', tab.id);
});
