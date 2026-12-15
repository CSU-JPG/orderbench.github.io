'use strict';
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const config = window.ORDERBENCH_CONFIG || {};
  const data = window.ORDERBENCH_DATA;
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // Configuration uses textContent and only HTTP(S) or local relative links.
  if (config.authors) {
    const authors = $('#authors');
    const entries = Array.isArray(config.authors) ? config.authors
      : config.authors.split(',').map(name => ({name: name.trim()})).filter(author => author.name);
    authors.replaceChildren();
    entries.forEach((author, index) => {
      if (index) authors.append(document.createTextNode(', '));
      const name = element('span', 'author-name', author.name);
      const marker = (author.affiliations || []).join(',') + (author.equalContribution ? '*' : '') + (author.corresponding ? '†' : '');
      if (marker) {
        const sup = element('sup', '', marker);
        const roles = [author.equalContribution && 'Equal contribution', author.corresponding && 'Corresponding author'].filter(Boolean);
        if (roles.length) sup.title = roles.join('; ');
        name.append(sup);
      }
      authors.append(name);
    });
    $('#equal-contribution-note').hidden = !entries.some(author => author.equalContribution);
    $('#corresponding-note').hidden = !entries.some(author => author.corresponding);
    $('#author-notes').hidden = !entries.some(author => author.equalContribution || author.corresponding);
  }
  if (config.affiliations?.length) {
    const affiliations = $('#affiliation');
    affiliations.replaceChildren();
    config.affiliations.forEach(affiliation => {
      const item = element('span', 'affiliation-item');
      item.append(element('sup', '', String(affiliation.id)), document.createTextNode(affiliation.name));
      affiliations.append(item);
    });
    affiliations.hidden = false;
  } else if (config.affiliation) {
    $('#affiliation').textContent = config.affiliation;
    $('#affiliation').hidden = false;
  }
  $$('[data-resource]').forEach(link => {
    const url = (config[link.dataset.resource] || '').trim();
    if (url && (/^https?:\/\//i.test(url) || /^(?:\.\/)?assets\/[\w./%-]+$/.test(url))) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('aria-disabled');
      link.removeAttribute('aria-label');
      link.removeAttribute('title');
      link.classList.remove('muted');
      $('.soon', link)?.remove();
    }
  });

  let protocol = 'ordering';
  let domainView = 'daily';
  let sort = {domain: 'daily', index: 0, ascending: false};

  function metricHeader(current, domain, index, divider = false) {
    const th = element('th', divider ? 'group-divider' : '');
    th.scope = 'col';
    const active = domain === sort.domain && index === sort.index;
    th.setAttribute('aria-sort', active ? (sort.ascending ? 'ascending' : 'descending') : 'none');
    const button = element('button', 'sort-button');
    button.type = 'button';
    button.dataset.sort = `${domain}-${index}`;
    button.setAttribute('aria-label', `Sort ${domain === 'daily' ? 'Daily Life' : 'Robot'} by ${current.metrics[index]}`);
    button.title = current.directions[index] === 1 ? 'Higher is better' : 'Lower is better';
    button.append(element('span', '', current.metrics[index]));
    button.append(element('span', 'sort-indicator', active ? (sort.ascending ? '↑' : '↓') : '↕'));
    button.addEventListener('click', () => {
      sort = {domain, index, ascending: active ? !sort.ascending : current.directions[index] < 0};
      renderResults();
      $(`[data-sort="${domain}-${index}"]`).focus({preventScroll:true});
    });
    th.append(button);
    return th;
  }

  const resultsPerPage = 8;
  let resultPage = 0;
  $('#results-prev').addEventListener('click', () => renderResults(resultPage - 1));
  $('#results-next').addEventListener('click', () => renderResults(resultPage + 1));

  function renderResults(page = 0) {
    const current = data[protocol];
    const domains = domainView === 'both' ? ['daily', 'robot'] : [domainView];
    const rows = [...current.models].sort((a, b) =>
      (a[sort.domain][sort.index] - b[sort.domain][sort.index]) * (sort.ascending ? 1 : -1));
    const table = $('#results-table');
    table.classList.toggle('both-domains', domainView === 'both');
    table.dataset.domain = domainView;
    $('#result-title').textContent = current.title;
    $('#table-caption').textContent = `${current.title}. ${domainView === 'both' ? 'Daily Life and Robot' : domainView === 'daily' ? 'Daily Life' : 'Robot'}. ${current.description}`;
    $('#result-description').textContent = current.description;

    const head = $('#results-head'); head.replaceChildren();
    const header = element('tr');
    const rank = element('th', 'rank-cell', 'Rank'); rank.scope = 'col';
    rank.title = `Performance rank by ${sort.domain === 'daily' ? 'Daily Life' : 'Robot'} ${current.metrics[sort.index]}`;
    const model = element('th', 'model-heading', 'Model'); model.scope = 'col';
    header.append(rank, model);
    if (domainView === 'both') {
      rank.rowSpan = 2; model.rowSpan = 2;
      domains.forEach(domain => {
        const th = element('th', `domain-heading ${domain}`, domain === 'daily' ? 'Daily Life' : 'Robot');
        th.colSpan = current.metrics.length; th.scope = 'colgroup'; header.append(th);
      });
      const metrics = element('tr');
      domains.forEach(domain => current.metrics.forEach((_, index) => metrics.append(metricHeader(current, domain, index, index === 0))));
      head.append(header, metrics);
    } else {
      current.metrics.forEach((_, index) => header.append(metricHeader(current, domainView, index)));
      head.append(header);
    }

    const best = {};
    domains.forEach(domain => {
      best[domain] = current.metrics.map((_, index) => {
        const scores = current.models.map(model => model[domain][index]);
        return current.directions[index] === 1 ? Math.max(...scores) : Math.min(...scores);
      });
    });
    const body = $('#results-body'); body.replaceChildren();
    const pageCount = Math.ceil(rows.length / resultsPerPage);
    resultPage = page;
    $('.result-pages').hidden = pageCount <= 1;
    $('#results-prev').disabled = page === 0;
    $('#results-next').disabled = page + 1 >= pageCount;
    $('#results-page').textContent = `Page ${page + 1} of ${pageCount}`;
    const start = page * resultsPerPage;
    rows.slice(start, start + resultsPerPage).forEach(row => {
      // Rank follows metric quality even when the user reverses display order.
      // Equal scores share the same competition rank.
      const position = 1 + current.models.filter(other =>
        current.directions[sort.index] * (other[sort.domain][sort.index] - row[sort.domain][sort.index]) > 0).length;
      const tr = element('tr'); tr.dataset.model = row.name;
      const rankCell = element('td', 'rank-cell');
      rankCell.append(element('span', `rank-badge${position <= 3 ? ` rank-${position}` : ''}`, String(position).padStart(2, '0')));
      const modelCell = element('th', 'model-cell'); modelCell.scope = 'row';
      modelCell.append(element('span', 'model-name', row.name));
      modelCell.append(element('span', 'model-type', row.type));
      tr.append(rankCell, modelCell);
      domains.forEach(domain => row[domain].forEach((score, index) => {
        const isBest = score === best[domain][index];
        const td = element('td', `${index === 0 ? 'main-score ' : ''}${isBest ? 'score-best ' : ''}${domainView === 'both' && index === 0 ? 'group-divider' : ''}`);
        td.dataset.scoreDomain = domain; td.dataset.metric = index;
        const value = score.toFixed(protocol === 'prediction' ? 4 : 2);
        td.append(element('span', 'score-value', value));
        if (isBest) td.setAttribute('aria-label', `${value}, best in protocol`);
        tr.append(td);
      }));
      body.append(tr);
    });
    const legend = $('#metric-legend'); legend.replaceChildren();
    const labels = protocol === 'prediction'
      ? [['CLIP ↑', 'Semantic similarity'], ['LPIPS ↓', 'Perceptual distance'], ['SSIM ↑', 'Structural similarity']]
      : [['Acc. ↑', 'Exact sequence accuracy'], ['L ↑', 'Longest common subsequence'], ['K ↑', 'Normalized inversion score'], ['P ↑', 'Position deviation score']];
    labels.forEach(([short, long]) => {
      const span = element('span'); span.append(element('b', '', short), document.createTextNode(long)); legend.append(span);
    });
    $('.table-scroll').scrollTop = 0;
  }

  function activateTab(tab, focus = false) {
    protocol = tab.dataset.protocol;
    sort = {domain: domainView === 'both' ? 'daily' : domainView, index: 0, ascending: false};
    $$('.result-tabs [role=tab]').forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1;
    });
    $('#result-panel').setAttribute('aria-labelledby', tab.id);
    renderResults();
    $('.table-scroll').scrollLeft = 0;
    if (focus) tab.focus();
  }
  const tabs = $$('.result-tabs [role=tab]');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); activateTab(tabs[next], true); }
    });
  });
  $$('.domain-switch button').forEach(button => button.addEventListener('click', () => {
    domainView = button.dataset.domain;
    sort = {domain: domainView === 'both' ? 'daily' : domainView, index: 0, ascending: false};
    $$('.domain-switch button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    renderResults();
    $('.table-scroll').scrollLeft = 0;
  }));


  function watchImage(img) {
    const fail = () => {
      if (!img.isConnected || img.id === 'dialog-image') return;
      const fallback = element('div', 'image-error', img.alt || 'Figure unavailable');
      fallback.setAttribute('role','img'); fallback.setAttribute('aria-label', img.alt || 'Figure unavailable');
      img.replaceWith(fallback);
    };
    img.addEventListener('error', fail, {once:true});
    if (img.complete && !img.naturalWidth) fail();
  }
  $$('img:not(#dialog-image)').forEach(watchImage);

  // Include the captions and adapt to wrapping on narrow screens.
  const visibleSamples = 5;
  const sampleWindows = $$('.domain-image');
  function sizeSampleWindows() {
    sampleWindows.forEach(viewer => {
      const rows = viewer.querySelectorAll('.dataset-sample');
      if (!rows.length) return;
      const last = rows[Math.min(visibleSamples, rows.length) - 1];
      const height = Math.ceil(last.getBoundingClientRect().bottom - rows[0].getBoundingClientRect().top);
      viewer.style.setProperty('--sample-window-height', `${height}px`);
    });
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(sizeSampleWindows);
    sampleWindows.forEach(viewer => [...viewer.querySelectorAll('.dataset-sample')].slice(0, visibleSamples).forEach(row => observer.observe(row)));
  } else window.addEventListener('resize', sizeSampleWindows);
  if (document.fonts) document.fonts.ready.then(sizeSampleWindows);
  sizeSampleWindows();

  const dialog = $('#image-dialog');
  $$('.figure-button').forEach(button => button.addEventListener('click', () => {
    $('#dialog-image').alt = button.dataset.caption;
    $('#dialog-image').src = button.dataset.image;
    $('#image-dialog-caption').textContent = button.dataset.caption;
    dialog.showModal(); document.body.classList.add('dialog-open');
    $('.dialog-image-wrap').scrollTop = 0;
  }));
  $('#dialog-image').addEventListener('error', () => { $('#image-dialog-caption').textContent = 'This figure is currently unavailable.'; });
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));

  if (config.bibtex && config.bibtex.trim()) {
    $('#citation').hidden = false;
    $('#bibtex').hidden = false; $('#bibtex').textContent = config.bibtex.trim();
    $('#copy-citation').hidden = false;
    $('#copy-citation').addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(config.bibtex.trim());
        $('#copy-status').textContent = 'Copied to clipboard.';
      } catch {
        const range = document.createRange(); range.selectNodeContents($('#bibtex'));
        const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
        $('#copy-status').textContent = 'Citation selected. Press Ctrl+C (or ⌘C) to copy.';
      }
    });
  }

  if (data) renderResults();
})();
