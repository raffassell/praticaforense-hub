document.addEventListener('pf-palestra-ready', () => {
  const sources = ['2025', '2024', '2023', '2022', 'storico'];
  const archive = document.getElementById('archivio-esame');
  const results = document.getElementById('archivio-risultati');
  const status = document.getElementById('archivio-stato');
  const more = document.getElementById('archivio-altre');
  const form = document.getElementById('archivio-filtri');
  const cache = new Map();
  const pageSize = 20;
  let revision = 0;
  let matches = [];
  let visible = 0;

  function appendText(parent, tag, value, classes = '') {
    const node = document.createElement(tag);
    node.textContent = value;
    node.className = classes;
    parent.append(node);
    return node;
  }

  function showPage() {
    // Card complete come le tracce Palestra (29 dic 2026): chip materia,
    // sessione, titolo serif, testo traccia in box. Niente righe collassate.
    const fragment = document.createDocumentFragment();
    for (const item of matches.slice(visible, visible + pageSize)) {
      const card = appendText(fragment, 'article', '', 'pf-traccia-card');
      const head = appendText(card, 'div', '', 'pf-traccia-head');
      appendText(head, 'span', item.materia, `pf-traccia-chip ${item.materia === 'Penale' ? 'pf-chip-penale' : item.materia === 'Amministrativo' ? 'pf-chip-amm' : 'pf-chip-civile'}`);
      const sessione = [`Sessione ${item.anno}`, item.atto ? `(${item.atto})` : '', item.corte ? `· ${item.corte}` : ''].filter(Boolean).join(' ');
      appendText(head, 'span', sessione, 'pf-traccia-meta');
      const titolo = item.atto || `Traccia ${item.materia} ${item.anno}${item.corte ? ' — ' + item.corte : ''}`;
      appendText(card, 'h3', titolo, 'pf-traccia-title');
      appendText(card, 'p', item.traccia, 'pf-traccia-text');
      const meta = [item.storico ? '23 anni di Atti' : 'Database Tracce Esame Avvocato'].filter(Boolean);
      appendText(card, 'p', meta.join(' · '), 'pf-traccia-source');
      for (const [label, value] of [
        ['Commenti e soluzioni riportate', item.soluzione], ['Domande sulle altre materie', item.domande],
        ['Soluzione 1', item['Soluzione 1']], ['Soluzione 2', item['Soluzione 2']]
      ]) {
        if (!value) continue;
        const part = appendText(card, 'details', '', 'pf-traccia-sol');
        appendText(part, 'summary', label, 'pf-traccia-sol-summary');
        appendText(part, 'p', value, 'pf-traccia-sol-text');
      }
      for (const link of item.link || []) {
        const anchor = appendText(card, 'a', link.etichetta, 'mr-3 inline-block underline text-sm');
        anchor.href = link.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
    }
    results.append(fragment);
    visible = Math.min(visible + pageSize, matches.length);
    status.textContent = matches.length ? `${visible} di ${matches.length} tracce` : 'Nessuna traccia trovata.';
    more.hidden = visible >= matches.length;
  }

  async function search() {
    const request = ++revision;
    const { raccolta, materia, anno, cerca } = Object.fromEntries(new FormData(form));
    const query = cerca.trim().toLocaleLowerCase('it');
    status.textContent = 'Caricamento delle tracce…';
    results.replaceChildren();
    more.hidden = true;
    try {
      const datasets = await Promise.all((raccolta ? [raccolta] : sources).map(source => {
        if (!cache.has(source)) {
          cache.set(source, fetch(`data/esame/${source}.json`).then(response => {
            if (!response.ok) throw new Error('Archivio non disponibile');
            return response.json();
          }).catch(error => {
            cache.delete(source);
            throw error;
          }));
        }
        return cache.get(source);
      }));
      if (request !== revision) return;
      matches = datasets.flat().filter(item =>
        (!materia || item.materia === materia) && (!anno || item.anno === Number(anno)) &&
        (!query || [item.traccia, item.atto, item.corte].some(value => value?.toLocaleLowerCase('it').includes(query)))
      );
      visible = 0;
      showPage();
    } catch {
      if (request === revision) status.textContent = 'Impossibile caricare le tracce. Premi Cerca per riprovare.';
    }
  }

  for (let year = 2025; year >= 2000; year -= 1) form.elements.anno.add(new Option(year, year));
  form.addEventListener('submit', event => { event.preventDefault(); search(); });
  for (const select of form.querySelectorAll('select')) select.addEventListener('change', search);
  archive.addEventListener('toggle', () => { if (archive.open && !revision) search(); });
  more.addEventListener('click', showPage);
});
