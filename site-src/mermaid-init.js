'use strict';

const diagramLocale = {
  en: {
    region: 'Mermaid diagram area',
    error: 'This diagram could not be rendered. The written chapter is still available.'
  },
  es: {
    region: 'Área del diagrama Mermaid',
    error: 'No se pudo mostrar este diagrama. El texto del capítulo sigue disponible.'
  }
}[document.documentElement.lang];


function prepareDiagrams() {
  const diagrams = [];
  for (const figure of document.querySelectorAll('.prose .diagram')) {
    const template = figure.querySelector('template.diagram-source');
    const source = template?.content.querySelector('code.language-mermaid');
    if (!source) continue;
    const node = document.createElement('div');
    node.className = 'mermaid';
    node.textContent = source.textContent;
    const loading = figure.querySelector('.diagram-loading');
    if (loading) loading.remove();
    template.replaceWith(node);
    figure.setAttribute('aria-busy', 'true');
    diagrams.push({ figure, node });
  }
  return diagrams;
}

function showFailure({ figure, node }) {
  figure.removeAttribute('aria-busy');
  figure.classList.add('diagram-error');
  node.replaceChildren();
  const note = document.createElement('p');
  note.className = 'diagram-error-note';
  note.textContent = diagramLocale?.error ?? 'Não foi possível renderizar este diagrama. O conteúdo textual do capítulo continua disponível.';
  figure.append(note);
}

function configureViewer({ figure, node }) {
  const svg = node.querySelector('svg');
  const width = svg?.viewBox.baseVal.width;
  if (!Number.isFinite(width) || width <= 0) throw new Error('Diagrama sem dimensões válidas');
  node.style.setProperty('--diagram-width', `${Math.ceil(width)}px`);

  const canvas = figure.querySelector('.diagram-canvas');
  const hint = figure.querySelector('.diagram-hint');
  const dialog = figure.querySelector('.diagram-viewer');
  const open = figure.querySelector('.diagram-open');
  const fit = figure.querySelector('.diagram-fit');
  const close = figure.querySelector('.diagram-close');
  const body = figure.querySelector('.diagram-viewer-body');
  let inlineLeft = 0;

  function updateOverflow() {
    const wide = canvas.scrollWidth > canvas.clientWidth + 1;
    const tall = canvas.scrollHeight > canvas.clientHeight + 1;
    canvas.tabIndex = wide || tall ? 0 : -1;
    if (!dialog?.open && hint) hint.hidden = !wide;
  }

  canvas.setAttribute('role', 'region');
  canvas.setAttribute('aria-label', diagramLocale?.region ?? 'Área do diagrama Mermaid');
  updateOverflow();
  if (typeof ResizeObserver === 'function') new ResizeObserver(updateOverflow).observe(canvas);
  else window.addEventListener('resize', updateOverflow);

  if (!open || !fit || !close || !body || typeof dialog?.showModal !== 'function') return;
  open.hidden = false;
  open.addEventListener('click', () => {
    inlineLeft = canvas.scrollLeft;
    dialog.showModal();
    body.append(canvas);
    canvas.scrollTo(0, 0);
    updateOverflow();
  });
  fit.addEventListener('click', () => {
    const adjusted = canvas.classList.toggle('is-fit');
    fit.setAttribute('aria-pressed', String(adjusted));
    canvas.scrollTo(0, 0);
    updateOverflow();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    canvas.classList.remove('is-fit');
    fit.setAttribute('aria-pressed', 'false');
    figure.insertBefore(canvas, hint);
    canvas.scrollLeft = inlineLeft;
    updateOverflow();
    open.focus({ preventScroll: true });
  });
}

async function renderDiagrams() {
  const diagrams = prepareDiagrams();
  if (!diagrams.length) return;
  if (!window.mermaid) {
    for (const diagram of diagrams) showFailure(diagram);
    return;
  }

  window.mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    // Measure flowchart labels as SVG text so node bounds and labels scale together.
    htmlLabels: false,
    fontFamily: 'Manrope, ui-sans-serif, system-ui, sans-serif',
    themeVariables: {
      darkMode: true,
      background: '#1c1825',
      primaryColor: '#302343',
      primaryTextColor: '#f2edf7',
      primaryBorderColor: '#a980ec',
      lineColor: '#bdafd0',
      secondaryColor: '#26374c',
      tertiaryColor: '#25202f',
      fontFamily: 'Manrope, ui-sans-serif, system-ui, sans-serif',
      fontSize: '15px',
      edgeLabelBackground: '#1c1825',
      clusterBkg: '#251d33',
      clusterBorder: '#6f5587',
      actorBkg: '#302343',
      actorBorder: '#a980ec',
      actorTextColor: '#f2edf7',
      actorLineColor: '#bdafd0',
      signalColor: '#bdafd0',
      signalTextColor: '#f2edf7',
      labelBoxBkgColor: '#26374c',
      labelBoxBorderColor: '#809bd0',
      labelTextColor: '#f2edf7',
      loopTextColor: '#f2edf7',
      noteBkgColor: '#3b2d23',
      noteTextColor: '#f2edf7',
      noteBorderColor: '#d2a35d',
      activationBkgColor: '#302343',
      activationBorderColor: '#a980ec'
    },
    flowchart: { useMaxWidth: false, htmlLabels: false, curve: 'basis', padding: 20 },
    sequence: { useMaxWidth: false, mirrorActors: false, wrap: true, width: 170, actorMargin: 30, diagramMarginX: 12, diagramMarginY: 12 }
  });

  await document.fonts?.ready;
  for (const diagram of diagrams) {
    try {
      await window.mermaid.run({ nodes: [diagram.node] });
      configureViewer(diagram);
      diagram.figure.removeAttribute('aria-busy');
      diagram.figure.classList.add('diagram-ready');
    } catch (error) {
      console.error('Falha ao renderizar diagrama Mermaid:', error);
      showFailure(diagram);
    }
  }
}

renderDiagrams().catch(error => {
  console.error('Falha ao iniciar os diagramas Mermaid:', error);
});
