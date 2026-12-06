'use strict';
(() => {
  const strip = document.getElementById('frame-strip');
  if (!strip) return;
  const {examples, labels} = window.ORDERBENCH_DEMOS;
  // Keep each example's edits when the visitor switches away and returns.
  const states = examples.map(() => ({order: [2, 0, 3, 1, 4], revealed: false}));
  let active = 0;
  const ordered = () => states[active].order.every((id, position) => id === position);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function render(focusId, direction) {
    const example = examples[active];
    const {stages} = example;
    const {order, revealed} = states[active];
    const previousScroll = strip.scrollLeft;
    strip.replaceChildren();
    order.forEach((id, position) => {
      const card = make('div', 'frame-card' + (ordered() ? ' ordered' : ''));
      const image = make('img', active === 0 ? '' : 'wide-frame');
      image.src = `assets/images/examples/${example.id}-${String(id + 1).padStart(2, '0')}.jpg`;
      image.alt = `${example.subject}: ${stages[id].toLowerCase()}`;
      image.width = 560; image.height = 400;
      image.addEventListener('error', () => {
        image.replaceWith(make('div', 'image-error', stages[id]));
      }, {once:true});
      const meta = make('div', 'frame-meta');
      meta.append(make('span', 'frame-label', revealed ? stages[id] : `Frame ${labels[id]}`));
      const controls = make('div', 'frame-tools');
      [-1, 1].forEach(step => {
        const button = make('button', '', step < 0 ? '←' : '→');
        button.type = 'button';
        button.disabled = position + step < 0 || position + step >= order.length;
        button.setAttribute('aria-label', `Move frame ${labels[id]} ${step < 0 ? 'left' : 'right'}`);
        button.dataset.id = id; button.dataset.direction = step;
        button.addEventListener('click', () => {
          [order[position], order[position + step]] = [order[position + step], order[position]];
          states[active].revealed = false; render(id, step);
        });
        controls.append(button);
      });
      meta.append(controls);
      card.append(image, make('span', 'frame-position', String(position + 1)), meta);
      strip.append(card);
    });
    strip.scrollLeft = previousScroll;
    document.getElementById('sequence-label').textContent = ordered() ? 'Chronological order' : 'Shuffled observations';
    document.getElementById('sequence-message').textContent = ordered() ? stages.join(' → ') : 'Use the arrows to reorder the frames.';
    const reveal = document.getElementById('reveal-button');
    reveal.textContent = revealed ? 'Order revealed ✓' : 'Reveal order →';
    reveal.disabled = revealed;
    if (focusId !== undefined) {
      let target = strip.querySelector(`[data-id="${focusId}"][data-direction="${direction}"]`);
      if (target.disabled) target = strip.querySelector(`[data-id="${focusId}"][data-direction="${-direction}"]`);
      target.focus({preventScroll:true});
      const card = target.closest('.frame-card').getBoundingClientRect();
      const bounds = strip.getBoundingClientRect();
      if (card.right > bounds.right) strip.scrollLeft += card.right - bounds.right;
      else if (card.left < bounds.left) strip.scrollLeft -= bounds.left - card.left;
    }
  }
  function showExample(step = 0) {
    active = (active + step + examples.length) % examples.length;
    const example = examples[active];
    const tag = document.getElementById('example-tag');
    tag.textContent = `${example.domain} · ${example.title}`;
    tag.dataset.domain = example.domain;
    document.getElementById('example-counter').textContent = `${active + 1} / ${examples.length}`;
    strip.setAttribute('aria-label', `Five frames showing ${example.subject}`);
    render();
    strip.scrollLeft = 0;
    if (step) document.getElementById('example-announcement').textContent = `Example ${active + 1} of ${examples.length}: ${tag.textContent}.`;
  }
  document.getElementById('previous-example').addEventListener('click', () => showExample(-1));
  document.getElementById('next-example').addEventListener('click', () => showExample(1));
  document.getElementById('shuffle-button').addEventListener('click', () => {
    const {order} = states[active];
    const previous = order.join();
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (ordered()) order.push(order.shift());
    if (order.join() === previous) [order[0], order[1]] = [order[1], order[0]];
    if (ordered()) order.push(order.shift());
    states[active].revealed = false; render();
  });
  document.getElementById('reveal-button').addEventListener('click', () => {
    states[active].order = [0, 1, 2, 3, 4]; states[active].revealed = true; render();
  });
  showExample();
})();
