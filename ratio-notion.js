// Trasforma gli elenchi numerati scritti in un unico paragrafo in voci separate.
const splitEnumeratedParagraph = (paragraph) => {
  if (paragraph.dataset.ratioSplit === 'true') return;
  const clone = paragraph.cloneNode(true);
  const lead = clone.querySelector(':scope > strong:first-child');
  const leadHtml = lead ? lead.outerHTML : '';
  if (lead) lead.remove();
  const body = clone.innerHTML.trim();
  if (!/(?:^|\s)1\)\s/.test(body) || !/(?:^|;)\s*2\)\s/.test(body)) return;
  const parts = body.split(/(?:^|;)\s*\d+\)\s*/).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return;
  const wrapper = document.createElement('div');
  wrapper.className = 'ratio-enumerated';
  wrapper.innerHTML = `${leadHtml ? `<p class="ratio-enumerated-lead">${leadHtml}</p>` : ''}<ol>${parts.map((part) => `<li>${part.replace(/;$/, '')}</li>`).join('')}</ol>`;
  paragraph.replaceWith(wrapper);
};

const enhanceRatioBlocks = (root = document) => {
  root.querySelectorAll?.('.hub-section-body p').forEach(splitEnumeratedParagraph);
};

enhanceRatioBlocks();
new MutationObserver((mutations) => {
  mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) enhanceRatioBlocks(node);
  }));
}).observe(document.body, { childList: true, subtree: true });
