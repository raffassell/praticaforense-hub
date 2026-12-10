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
    const fragment = document.createDocumentFragment();
    for (const item of matches.slice(visible, visible + pageSize)) {
      const details = appendText(fragment, 'details', '', 'rounded-xl border border-slate-200 dark:border-slate-700 p-3');
      const preview = item.traccia.replace(/\s+/g, ' ');
      const title = preview.length > 126 ? preview.slice(0, 123) + '…' : preview;
      appendText(details, 'summary', `${item.materia} · ${item.anno} — ${title}`, 'cursor-pointer font-semibold');
      details.addEventListener('toggle', () => {
        if (!details.open || details.childElementCount > 1) return;
        const meta = [item.storico ? '23 anni di Atti' : 'Database Tracce Esame Avvocato', item.corte, item.atto].filter(Boolean);
        appendText(details, 'p', meta.join(' · '), 'mt-3 text-xs text-slate-500 dark:text-slate-400');
        appendText(details, 'p', item.traccia, 'mt-2 whitespace-pre-wrap break-words text-sm');
        for (const [label, value] of [
          ['Commenti e soluzioni riportate', item.soluzione], ['Domande sulle altre materie', item.domande],
          ['Soluzione 1', item['Soluzione 1']], ['Soluzione 2', item['Soluzione 2']]
        ]) {
          if (!value) continue;
          const part = appendText(details, 'details', '', 'mt-3 text-sm');
          appendText(part, 'summary', label, 'cursor-pointer font-semibold');
          appendText(part, 'p', value, 'mt-2 whitespace-pre-wrap break-words');
        }
        for (const link of item.link || []) {
          const anchor = appendText(details, 'a', link.etichetta, 'mt-2 mr-3 inline-block underline text-sm');
          anchor.href = link.url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
        }
      });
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
