
import { cp, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { readFile, readdir } from 'node:fs/promises';

const translations = JSON.parse(await readFile(new URL('../site-src/locales.json', import.meta.url), 'utf8'));
const architectureTranslations = JSON.parse(await readFile(new URL('../site-src/architecture-locales.json', import.meta.url), 'utf8'));
const demoTranslations = JSON.parse(await readFile(new URL('../site-src/demo-locales.json', import.meta.url), 'utf8'));
const paths = ['', 'demonstracao/', 'estudos/', 'portfolio/'];
const options = [['pt-BR', 'Português', ''], ['en', 'English', 'en/'], ['es', 'Español', 'es/']];
const studySource = new URL('../site-src/chapters/', import.meta.url);
const studyFiles = Object.fromEntries(await Promise.all(Object.keys(translations).map(async locale =>
  [locale, new Set(await readdir(new URL(locale + '/', studySource)))])));
const translatedStudy = route => /^estudos\/[a-z0-9-]+\.html$/.test(route) && Object.values(studyFiles)
  .every(files => files.has(route.slice('estudos/'.length).replace(/\.html$/, '.md')));


export function pageLanguage({ base, canonical, siteUrl, locale = 'pt-BR' }) {
  const route = canonical.slice(siteUrl.length + 1).replace(/^(?:en|es)\//, '');
  const prefix = locale === 'pt-BR' ? '' : locale + '/';
  const equivalent = paths.includes(route) || translatedStudy(route);
  const dictionary = translations[locale];
  const alternates = equivalent ? options.map(([code,, directory]) =>
    `<link rel="alternate" hreflang="${code}" href="${siteUrl}/${directory}${route}">`
  ).join('\n') : '';
  const links = options.map(([code, label, directory]) => {
    const current = code === locale ? ' aria-current="page"' : '';
    const target = base + directory + (equivalent ? route : code === 'pt-BR' ? route : 'estudos/');
    const labelText = !equivalent && code !== 'pt-BR' ? label + ' · ' + translations[code].pages[2][0] : label;
    return `<a hreflang="${code}" lang="${code}" href="${target}"${current}>${labelText}</a>`;
  });
  const menu = `<nav class="site-languages" aria-label="${dictionary?.language ?? 'Idioma'}">${links.join('')}</nav>`;
  return { menu, alternates, dictionary, navigationBase: base + prefix };
}

export function translateLayout(layout, settings) {
  const { menu, alternates, dictionary, navigationBase } = pageLanguage(settings);
  let html = layout.replace('{{LANGUAGE_MENU}}', menu)
    .replace('{{ALTERNATES}}', alternates)
    .replaceAll('{{NAV_BASE}}', navigationBase);
  if (!dictionary) return html;
  const replacements = {
    '<html lang="pt-BR"': `<html lang="${settings.locale}"`,
    'content="pt_BR"': `content="${dictionary.locale}"`,
    'Pular para o conteúdo': dictionary.skip,
    'Navegação principal': dictionary.navigation,
    'Links do projeto': dictionary.projectLinks,
    'Runavolt: arquitetura pública': 'Runavolt',
    'documentação pública': dictionary.brand,
    '· assistente de chamados': dictionary.footer,
    'Documentação pública de arquitetura e trilha de estudos construída a partir de um projeto real de acompanhamento de chamados.': dictionary.footerDescription,
    'Site estático. Não acessa conversas, banco local, chaves, sessões nem dados operacionais.': dictionary.footerSafety,
    'Conteúdo sanitizado, com exemplos fictícios. Apache-2.0.': dictionary.footerLicense,
    'Código do blog': dictionary.source,
    '>Arquitetura<': `>${dictionary.pages[0][0]}<`,
    '>Demonstração<': `>${dictionary.pages[1][0]}<`,
    '>Blog de estudos<': `>${dictionary.pages[2][0]}<`,
    '>Estudos<': `>${dictionary.pages[2][0]}<`,
    '>Portfólio<': `>${dictionary.pages[3][0]}<`,
    '>Portfólio do autor<': `>${dictionary.pages[3][0]}<`
  };
  for (const [from, to] of Object.entries(replacements)) html = html.replaceAll(from, to);
  return html;
}

function translateTemplate(source, translations) {
  const phrases = Object.keys(translations).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(phrases.map(phrase => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  return source.replace(pattern, text => translations[text]);
}

function renderLocalizedPortfolio(source, locale, translations) {
  return translateTemplate(source, translations)
    .replaceAll('href="https://leodah20.github.io/', `href="https://leodah20.github.io/${locale}/`);
}

function translateLabels(template, labels, escapeHtml) {
  return template.split(/(<[^>]*>)/g).map(part => {
    if (part.startsWith('<')) {
      return part.replace(/\b(aria-label|alt|title|label)="([^"]+)"/g, (attribute, name, label) =>
        Object.hasOwn(labels, label) ? `${name}="${escapeHtml(labels[label])}"` : attribute);
    }
    const label = part.trim();
    return Object.hasOwn(labels, label) ? part.replace(label, () => escapeHtml(labels[label])) : part;
  }).join('');
}

function renderLocalizedDemo(template, locale, escapeHtml) {
  return translateLabels(template, demoTranslations[locale], escapeHtml)
    .replace('href="{{BASE}}">', 'href="../">')
    .replace(/(?:\{\{BASE\}\}|\.\.\/)assets\/demo-grupo\/(?![^"]+\.vtt")/g, `{{BASE}}assets/demo-grupo/${locale}/`)
    .replace(new RegExp(`(<track [^>]*srclang="${locale}"[^>]*)(>)`, 'g'), '$1 default$2');
}

export async function writeLocalizedPages({ outDir, chapters, renderPage, renderMarkdown, siteUrl, escapeHtml, architecture, demoTemplate, studiesTemplate, contentBase, renderStudyTracks }) {
  const urls = [];
  const bodyClasses = ['page-architecture', 'page-demo', 'page-studies', 'page-portfolio'];
  const currentKeys = ['archCurrent', 'demoCurrent', 'studiesCurrent', 'portfolioCurrent'];
  const portfolioTemplate = await readFile(new URL('../site-src/portfolio.html', import.meta.url), 'utf8');
  for (const [locale, dict] of Object.entries(translations)) {
    await cp(new URL(`../site-src/demo-media/${locale}/`, import.meta.url),
      path.join(outDir, 'assets', 'demo-grupo', locale), { recursive: true });
    const architectureLocale = architectureTranslations[locale];
    await writeFile(path.join(outDir, 'assets', `architecture-${locale}.js`),
      `const architectureMapLocale = ${JSON.stringify(architectureLocale.map)};\n`, 'utf8');
    for (const [index, [, title, description]] of dict.pages.entries()) {
      const route = paths[index];
      const base = route ? '../../' : '../';
      const canonical = `${siteUrl}/${locale}/${route}`;
      let content;
      let extraHead = '';
      if (index === 0) {
        content = translateLabels(architecture, architectureLocale.html, escapeHtml)
          .replaceAll('href="{{BASE}}demonstracao/', 'href="./demonstracao/')
          .replaceAll('href="{{BASE}}estudos/', 'href="./estudos/');
        extraHead = `<script defer src="${base}assets/architecture-${locale}.js?v=idiomas-v1"></script>\n<script defer src="${base}assets/architecture.js?v=idiomas-v1"></script>`;
      } else if (index === 2) {
        const isEnglish = locale === 'en';
        const studyChapters = chapters.map(chapter => ({
          ...chapter,
          title: dict.chapters[chapter.order - 1] ?? chapter.title,
          summary: dict.chapterSummaries[chapter.slug] ?? chapter.summary,
          href: translatedStudy(`estudos/${chapter.slug}.html`) ? undefined : `../../estudos/${chapter.slug}.html`,
          tags: chapter.tags.map(tag => dict.studyTags[tag] ?? tag)
        }));
        const tracks = Object.fromEntries(Object.entries({"base":"Fundamentos","produto":"Produto e dados","operacao":"Redes e operação"})
          .map(([key, label]) => [key, dict.studiesText[label]]));
        content = translateTemplate(studiesTemplate, dict.studiesText)
          .replaceAll('{{BASE}}estudos/', './')
          .replaceAll('{{BASE}}', '../')
          .replaceAll('{{CONTENT_BASE}}', contentBase)
          .replaceAll('{{POST_COUNT}}', String(chapters.length))
          .replaceAll('{{POSTS}}', renderStudyTracks(studyChapters, {
            tracks,
            forms: isEnglish ? ['chapter', 'chapters'] : ['capítulo', 'capítulos'],
            tagsLabel: isEnglish ? 'Chapter topics' : 'Temas del capítulo'
          }));
      } else if (index === 3) {
        content = renderLocalizedPortfolio(portfolioTemplate, locale, dict.portfolioText);
      } else {
        content = renderLocalizedDemo(demoTemplate, locale, escapeHtml);
        extraHead = `<link rel="stylesheet" href="${base}assets/demo.css?v=escritorio-v2"><script defer src="${base}assets/demo-ops.js?v=capturas-desktop"></script>`;
      }
      const output = path.join(outDir, locale, route);
      await mkdir(output, { recursive: true });
      await writeFile(path.join(output, 'index.html'), await renderPage({
        title: `${title} · Runavolt`, description, canonical, base, locale, bodyClass: bodyClasses[index],
        content, extraHead,
        [currentKeys[index]]: ' aria-current="page"'
      }), 'utf8');
      urls.push(canonical);
    }
    for (const chapter of chapters) {
      const route = `estudos/${chapter.slug}.html`;
      if (!translatedStudy(route)) continue;
      const file = new URL(`${locale}/${chapter.slug}.md`, studySource);
      const markdown = await readFile(file, 'utf8');
      const { html, toc } = renderMarkdown(markdown, 'estudos');
      const languageIndex = locale === 'es' ? 2 : 1;
      const labels = [["Diagrama Mermaid em tela cheia", "Full-screen Mermaid diagram", "Diagrama Mermaid en pantalla completa"], ["Abrir em tela cheia", "Open full screen", "Abrir en pantalla completa"], ["Carregando diagrama…", "Loading diagram…", "Cargando diagrama…"], ["Ajustar à tela", "Fit to screen", "Ajustar a la pantalla"], [">Fechar<", ">Close<", ">Cerrar<"], ["Diagrama Mermaid", "Mermaid diagram", "Diagrama Mermaid"], ["Deslize para os lados para acompanhar o diagrama.", "Scroll horizontally to explore the diagram.", "Desplázate horizontalmente para explorar el diagrama."]];
      const prose = labels.reduce((partial, row) => partial.replaceAll(row[0], row[languageIndex]), html)
        .replace(/href="\.\/([a-z0-9-]+\.html)(#[^"]*)?"/g, (href, file, fragment = '') => {
          const route = `estudos/${file}`;
          return translatedStudy(route) ? href : `href="../../${route}${fragment}" hreflang="pt-BR"`;
        });
      const title = dict.chapters[chapter.order - 1];
      const base = '../../';
      const canonical = `${siteUrl}/${locale}/${route}`;
      const section = dict.pages[2][0];
      const description = dict.chapterSummaries[chapter.slug];
      if (!description) throw new Error(`Missing ${locale} description for ${chapter.slug}`);
      const contents = locale === 'es' ? 'En este capítulo' : 'In this chapter';
      const body = [
        '<section class="article-header" data-light-field><div class="container">',
        `<p class="eyebrow"><a href="./">${escapeHtml(section)}</a> · ${chapter.number}</p>`,
        `<h1>${escapeHtml(title)}</h1><p class="lead">${escapeHtml(description)}</p></div></section>`,
        '<div class="container article-layout">',
        `<article class="prose">${prose}</article>`,
        `<aside class="toc" aria-label="${contents}"><p>${contents}</p><ol>${toc.map(item => `<li><a href="#${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`).join('')}</ol></aside>`,
        '</div>'
      ].join('\n');
      const extraHead = '<script defer src="../../assets/vendor/mermaid/mermaid.min.js"></script>\n<script defer src="../../assets/mermaid-init.js?v=20261206-svg-labels"></script>';
      await writeFile(path.join(outDir, locale, route), await renderPage({
        title: `${title} · Runavolt`, description, canonical, base, locale, bodyClass: 'page-article',
        content: body, extraHead, studiesCurrent: ' aria-current="page"'
      }), 'utf8');
      urls.push(canonical);
    }

  }
  return urls;
}
