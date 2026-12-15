'use strict';
(() => {
  const root = document.getElementById('interactive-demo');
  if (!root || !window.ORDERBENCH_DEMOS) return;
  const {examples, labels} = window.ORDERBENCH_DEMOS;
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const frameImage = (example, frame) => {
    const img = make('img', example.id === 'sunflower' ? '' : 'wide-frame');
    img.src = `assets/images/examples/${example.id}-${String(frame + 1).padStart(2, '0')}.jpg`;
    img.alt = `${example.subject}: ${example.stages[frame].toLowerCase()}`;
    img.width = 560; img.height = 400;
    img.addEventListener('error', () => {
      img.replaceWith(make('div', 'image-error', 'Frame unavailable'));
    }, {once: true});
    return img;
  };
  const updateExample = (prefix, example, index, total, announce) => {
    const tag = $(`${prefix}-tag`);
    tag.textContent = `${example.domain} · ${example.title}`;
    tag.dataset.domain = example.domain;
    $(`${prefix}-counter`).textContent = `${index + 1} / ${total}`;
    $(`${prefix}-goal`).textContent = `Goal: ${example.goal}`;
    if (announce) $(`${prefix}-announcement`).textContent = `Example ${index + 1} of ${total}: ${tag.textContent}.`;
  };

  // Progress scores are evaluated only by the temporal order they induce (paper, Evaluation Protocols).
  const progressExamples = [...examples.slice(3), ...examples.slice(0, 3)];
  const progressStates = progressExamples.map(() => ({values: [50, 50, 50, 50, 50], checked: false, reference: false}));
  const shuffledFrames = [2, 0, 3, 1, 4];
  let progressIndex = 0;
  function progressFeedback() {
    const state = progressStates[progressIndex];
    // Match the evaluator's stable sort: equal estimates keep their displayed order.
    const tied = new Set(state.values).size < shuffledFrames.length;
    const order = [...shuffledFrames].sort((a, b) => state.values[a] - state.values[b]);
    let pairs = 0;
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) if (order[i] < order[j]) pairs++;
    }
    const correct = state.checked && pairs === 10;
    $('progress-description').textContent = state.reference
      ? 'The correct sequence, from the start of the event to its completion.'
      : 'Set each frame’s progress from 0% (start) to 100% (goal complete).';
    $('progress-label').textContent = state.reference ? 'Correct sequence restored' : !state.checked ? 'Estimate event progress' : correct ? 'Correct order' : 'Try another ranking';
    $('progress-message').textContent = state.reference
      ? 'Read the stages from left to right to see how the event unfolds.'
      : !state.checked ? 'Give later frames higher percentages, then check the temporal order.'
      : `${pairs} / 10 pairwise relations correct. Your order: ${order.map(i => `Frame ${labels[i]}`).join(' → ')}.` +
        (tied ? ' Ties keep the displayed order.' : '');
    $('progress-reference').hidden = !state.reference;
    $('progress-reference').textContent = 'Your estimates are saved. Go back to continue editing them.';
    $('progress-reveal').textContent = state.reference ? 'Back to my estimates' : 'Restore correct order';
    $('progress-reveal').classList.toggle('dark', state.reference);
    $('progress-check').hidden = state.reference;
    $('progress-strip').querySelectorAll('.frame-card').forEach(card => card.classList.toggle('ordered', state.reference || correct));
  }
  function renderProgress(announce = false) {
    const example = progressExamples[progressIndex];
    const state = progressStates[progressIndex];
    const strip = $('progress-strip');
    strip.replaceChildren();
    strip.setAttribute('aria-label', `${state.reference ? 'Correct chronological sequence for' : 'Estimate progress in'} ${example.subject}`);
    const displayOrder = state.reference ? [0, 1, 2, 3, 4] : shuffledFrames;
    displayOrder.forEach(frame => {
      const card = make('div', 'frame-card progress-card');
      const meta = make('div', 'frame-meta');
      meta.append(make('span', 'frame-label', `Frame ${labels[frame]}`));
      const value = make('output', 'progress-value', `${state.values[frame]}%`);
      value.hidden = state.reference;
      const input = make('input', 'progress-slider');
      input.id = `progress-value-${frame}`;
      input.type = 'range'; input.min = 0; input.max = 100; input.step = 1;
      input.value = state.values[frame]; input.dataset.frame = frame;
      input.disabled = state.reference;
      input.setAttribute('aria-label', `Frame ${labels[frame]} progress percentage`);
      input.setAttribute('aria-valuetext', `${state.values[frame]} percent`);
      value.setAttribute('for', input.id);
      input.addEventListener('input', () => {
        state.values[frame] = Number(input.value); state.checked = false;
        value.textContent = `${input.value}%`;
        input.setAttribute('aria-valuetext', `${input.value} percent`);
        progressFeedback();
      });
      meta.append(value);
      const controls = make('div', 'progress-controls');
      controls.hidden = state.reference;
      controls.append(input);
      const endpoints = make('div', 'range-endpoints');
      endpoints.setAttribute('aria-hidden', 'true');
      endpoints.append(make('span', '', '0% Start'), make('span', '', '100% Done'));
      controls.append(endpoints);
      card.append(frameImage(example, frame), meta, controls);
      if (state.reference) {
        card.append(make('span', 'frame-position', String(frame + 1)), make('p', 'progress-stage', example.stages[frame]));
      }
      strip.append(card);
    });
    strip.scrollLeft = 0;
    updateExample('progress', example, progressIndex, progressExamples.length, announce);
    progressFeedback();
  }
  for (const [id, step] of [['progress-previous', -1], ['progress-next', 1]]) {
    $(id).addEventListener('click', () => {
      progressIndex = (progressIndex + step + progressExamples.length) % progressExamples.length;
      renderProgress(true);
    });
  }
  $('progress-check').addEventListener('click', () => { progressStates[progressIndex].checked = true; progressFeedback(); });
  $('progress-reveal').addEventListener('click', () => {
    const state = progressStates[progressIndex]; state.reference = !state.reference; renderProgress();
  });
  $('progress-reset').addEventListener('click', () => {
    progressStates[progressIndex] = {values: [50, 50, 50, 50, 50], checked: false, reference: false};
    renderProgress();
  });

  // This is a task walkthrough: reveal a recorded fifth frame, never simulate an online model response.
  const predictionExamples = [...examples.slice(1), examples[0]];
  const predictionStates = predictionExamples.map(() => ({cursor: 0, revealed: false}));
  let predictionIndex = 0;
  function updatePrediction() {
    const state = predictionStates[predictionIndex];
    $('prediction-strip').querySelectorAll('.observation-card').forEach(card => {
      const selected = Number(card.dataset.frame) === state.cursor;
      card.classList.toggle('is-current', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
    $('prediction-label').textContent = state.revealed ? 'Ground truth revealed' : 'Four observed frames → one future frame';
    $('prediction-message').textContent = state.revealed
      ? 'The fifth image is the held-out dataset frame.'
      : 'Explore the observed sequence, then reveal the real next frame.';
    $('prediction-reveal').textContent = state.revealed ? 'Ground truth shown ✓' : 'Reveal next frame →';
    $('prediction-reveal').disabled = state.revealed;
  }
  function selectContext(frame, revealInStrip = false) {
    predictionStates[predictionIndex].cursor = frame;
    updatePrediction();
    if (revealInStrip) {
      const strip = $('prediction-strip');
      const card = strip.querySelector('.is-current');
      const bounds = strip.getBoundingClientRect();
      const rect = card.getBoundingClientRect();
      if (rect.right > bounds.right) strip.scrollLeft += rect.right - bounds.right;
      else if (rect.left < bounds.left) strip.scrollLeft -= bounds.left - rect.left;
    }
  }
  function renderTarget() {
    const target = $('prediction-strip').querySelector('.target-frame');
    const state = predictionStates[predictionIndex];
    target.replaceChildren();
    if (state.revealed) target.append(frameImage(predictionExamples[predictionIndex], 4));
    else {
      const placeholder = make('div', 'target-placeholder');
      placeholder.setAttribute('aria-label', 'The fifth frame is hidden');
      placeholder.append(make('span', '', '?'));
      target.append(placeholder);
    }
    const meta = make('div', 'frame-meta');
    meta.append(make('span', 'frame-label', state.revealed ? 'Ground truth' : 'Predict frame 5'));
    target.append(make('span', 'frame-position', '5'), meta);
    target.classList.toggle('ordered', state.revealed);
    updatePrediction();
  }
  function renderPrediction(announce = false) {
    const example = predictionExamples[predictionIndex];
    const strip = $('prediction-strip');
    strip.replaceChildren();
    strip.setAttribute('aria-label', `Four observed frames and the hidden next frame for ${example.subject}`);
    for (let frame = 0; frame < 4; frame++) {
      const card = make('button', 'frame-card observation-card');
      card.type = 'button'; card.dataset.frame = frame;
      card.setAttribute('aria-label', `Select observed frame ${frame + 1}: ${example.stages[frame]}`);
      const meta = make('span', 'frame-meta');
      meta.append(make('span', 'frame-label', `Observed frame ${frame + 1}`));
      card.append(frameImage(example, frame), make('span', 'frame-position', String(frame + 1)), meta);
      card.addEventListener('click', () => { selectContext(frame); });
      strip.append(card);
    }
    strip.append(make('div', 'frame-card target-frame'));
    renderTarget(); strip.scrollLeft = 0;
    selectContext(predictionStates[predictionIndex].cursor, true);
    updateExample('prediction', example, predictionIndex, predictionExamples.length, announce);
  }
  for (const [id, step] of [['prediction-previous', -1], ['prediction-next', 1]]) {
    $(id).addEventListener('click', () => {
      predictionIndex = (predictionIndex + step + predictionExamples.length) % predictionExamples.length;
      renderPrediction(true);
    });
  }
  $('prediction-reveal').addEventListener('click', () => {
    predictionStates[predictionIndex].revealed = true; renderTarget();
    const strip = $('prediction-strip'); strip.scrollLeft = strip.scrollWidth - strip.clientWidth;
  });
  $('prediction-reset').addEventListener('click', () => {
    predictionStates[predictionIndex] = {cursor: 0, revealed: false};
    renderPrediction();
  });

  const tabs = [...root.querySelectorAll('.demo-tabs [role=tab]')];
  function activate(tab, focus = false) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1;
      $(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus({preventScroll: true});
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); activate(tabs[next], true); }
    });
  });
  renderProgress(); renderPrediction();
})();
