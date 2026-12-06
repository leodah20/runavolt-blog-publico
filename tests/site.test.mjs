import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildSite } from '../scripts/build-site.mjs';
import { assertPublicSite, inspectPublicText } from '../scripts/site-content-guard.mjs';

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}

test('proteção de publicação recusa exemplos sintéticos e não revela os valores', async () => {
  // Deliberately fake samples, never read credentials or runtime data.
  const samples = [
    ['password="somente-simulacao-123"', 'credential-value'],
    ['senha: "teste-curto"', 'credential-value'],
    ['api_key=' + 'valorSINTETICO'.repeat(3), 'credential-value'],
    ['ghp_' + 'A'.repeat(36), 'provider-token'],
    ['sk-proj-' + 'X'.repeat(35), 'provider-token'],
    ['Bearer ' + 'Z'.repeat(24), 'bearer-token'],
    ['eyJhbGciOiJub25lIn0.' + 'Y'.repeat(12) + '.' + 'Z'.repeat(12), 'jwt'],
    ['-----BEGIN PRIVATE KEY-----\nDADO FICTICIO', 'private-key'],
    ['https://simulacao-inexistente.ngrok-free.dev', 'tunnel-address'],
    ['https://simulacao-inexistente.ts.net', 'tunnel-address'],
    ['https://central-simulada.test-not-allowed.invalid-real', 'unreviewed-address'],
    ['10.251.252.253', 'operational-ip'],
    ['https://[fd00:1234::99]/', 'operational-ipv6'],
    ['contato-simulado@dominio-sintetico.invalid-real', 'personal-email'],
    ['C:/Users/Pessoa-Ficticia/config', 'personal-path'],
    ['https://usuario:senha-ficticia@example.invalid/', 'credential-url'],
    ['GET %2fapi%2fcases', 'real-route'],
    ['senha=&quot;segredo-ficticio&quot;', 'credential-value'],
    [String.raw`GET \u002fapi\u002fcases`, 'real-route']
  ];
  for (const [text, rule] of samples) {
    assert.ok(inspectPublicText(text).includes(rule), 'Regra não detectou amostra sintética: ' + rule);
    const out = await mkdtemp(path.join(os.tmpdir(), 'runavolt-guard-'));
    try {
      await writeFile(path.join(out, 'fixture.html'), '<p>' + text + '</p>');
      await assert.rejects(assertPublicSite(out), error => {
        assert.ok(error.message.includes(rule));
        assert.ok(!error.message.includes(text), 'Diagnóstico não deve imprimir o conteúdo');
        return true;
      });
    } finally { await rm(out, { recursive: true, force: true }); }
  }
  for (const text of [
    'GET /api/exemplo/chamados', '198.51.100.24', '192.0.2.10', '203.0.113.1', '127.0.0.1',
    'https://example.invalid/', 'http://localhost:8080/', 'contato@example.com',
    'senha="<omitido>"', 'token="[redacted]"', 'senha: ${SEGREDO}',
    'Cookie: case_session=<cookie omitido>', 'https://github.com/example/private-runtime',
    'https://www.sqlite.org/wal.html'
  ]) assert.deepEqual(inspectPublicText(text), [], 'Exemplo seguro foi recusado');
});

function assertInternalLinksExist(file, html) {
  const root = path.resolve(path.dirname(file));
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
    const clean = decodeURIComponent(href.split('#')[0].split('?')[0]);
    if (!clean) continue;
    let target = path.resolve(root, clean);
    if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
    assert.ok(existsSync(target), `${path.basename(file)} aponta para ${href}, que não existe`);
  }
}

function webpDimensions(image) {
  assert.equal(image.subarray(0, 4).toString(), 'RIFF');
  assert.equal(image.subarray(8, 12).toString(), 'WEBP');
  assert.equal(image.readUInt32LE(4) + 8, image.length, 'Tamanho RIFF inválido');
  for (let offset = 12; offset + 8 <= image.length;) {
    const kind = image.toString('ascii', offset, offset + 4);
    const size = image.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + size + (size & 1);
    assert.ok(end <= image.length, 'Bloco WebP truncado');
    if (kind === 'VP8 ') {
      assert.ok(size >= 10, 'Cabeçalho VP8 truncado');
      assert.deepEqual([...image.subarray(start + 3, start + 6)], [157, 1, 42]);
      return [image.readUInt16LE(start + 6) & 16383, image.readUInt16LE(start + 8) & 16383];
    }
    if (kind === 'VP8L') {
      assert.ok(size >= 5, 'Cabeçalho VP8L truncado');
      assert.equal(image[start], 0x2f, 'Assinatura VP8L inválida');
      const bits = image.readUInt32LE(start + 1);
      assert.equal(bits >>> 29, 0, 'Versão VP8L inválida');
      return [(bits & 16383) + 1, ((bits >>> 14) & 16383) + 1];
    }
    offset = end;
  }
  assert.fail('WebP sem imagem VP8 ou VP8L');
}

test('gera o site público de arquitetura e estudos sem dados operacionais', async () => {
  const outDir = await mkdtemp(path.join(os.tmpdir(), 'runavolt-site-'));
  try {
    const result = await buildSite({ outDir });
    await assertPublicSite(outDir);
    assert.equal(result.chapters, 13);
    assert.equal(result.pages, result.chapters + 5 + 8 + 26);

    const files = walk(outDir);
    const htmlFiles = files.filter(file => file.endsWith('.html'));
    assert.equal(htmlFiles.length, result.pages);
    const letters = readFileSync(path.join(outDir, 'assets/brand/runavolt-wordmark.svg'), 'utf8');
    assert.match(letters, /id="letters"/);
    const banner = readFileSync(new URL('../site-src/readme-banner.svg', import.meta.url), 'utf8');
    const shapes = [...letters.matchAll(/<path [^>]*\bd="([^"]+)"/g)];
    assert.equal(shapes.length, 2);
    for (const [, geometry] of shapes) assert.ok(banner.includes(geometry));
    for (const page of htmlFiles) {
      const html = readFileSync(page, 'utf8');
      for (const region of ['header', 'footer']) {
        const block = html.match(new RegExp('<' + region + '\\b[\\s\\S]*?</' + region + '>'))?.[0];
        assert.match(block, /runavolt-wordmark\.svg#letters/, page);
        assert.doesNotMatch(block, /<strong>RUNAVOLT<\/strong>/, page);
      }
    }

    for (const required of ['index.html', '404.html', 'estudos/index.html', 'demonstracao/index.html', 'robots.txt', 'sitemap.xml', '.nojekyll']) {
      assert.ok(existsSync(path.join(outDir, required)), `faltou ${required}`);
    }

    for (const locale of ['en', 'es']) {
      for (const route of ['', 'demonstracao/', 'estudos/', 'portfolio/']) {
        const localized = readFileSync(path.join(outDir, locale, route, 'index.html'), 'utf8');
        assert.ok(localized.includes('<html lang="' + locale + '">'));
        assert.ok(localized.includes('hreflang="' + locale + '"'));
        const portuguese = readFileSync(path.join(outDir, route, 'index.html'), 'utf8');
        assert.ok(portuguese.includes('href="https://leodah20.github.io/runavolt-blog-publico/' + locale + '/' + route + '"'));
      }
      const localizedHome = readFileSync(path.join(outDir, locale, 'index.html'), 'utf8');
      assert.ok(localizedHome.includes('id="arch-tabs"'));
      assert.ok(localizedHome.includes('href="./estudos/04-http-apis-e-redes.html"'));
      assert.ok(localizedHome.includes(`../assets/architecture-${locale}.js`));
      assert.ok(existsSync(path.join(outDir, 'assets', `architecture-${locale}.js`)));
      const localizedDemo = readFileSync(path.join(outDir, locale, 'demonstracao/index.html'), 'utf8');
      assert.equal([...localizedDemo.matchAll(/data-ops-view>/g)].length, 7);
      assert.equal([...localizedDemo.matchAll(/data-ops-frame/g)].length, 7);
      assert.match(localizedDemo, /<video class="demo-flow-wide"/);
      assert.ok(localizedDemo.includes(`assets/demo-grupo/${locale}/fluxo-central.mp4`));
      assert.ok(localizedDemo.includes(`srclang="${locale}"`));
      const localizedStudies = readFileSync(path.join(outDir, locale, 'estudos/index.html'), 'utf8');
      assert.equal([...localizedStudies.matchAll(/<span lang="pt-BR">/g)].length, 0);
      assert.equal([...localizedStudies.matchAll(/data-post data-track=/g)].length, result.chapters);
      assert.equal([...localizedStudies.matchAll(/data-study-track=/g)].length, 4);
      assert.ok(localizedStudies.includes('data-post-search'));
      assert.ok(localizedStudies.includes('href="./03-fluxo-de-dados.html"'));
      const slug = '01-negocio-e-arquitetura.html';
      const localizedChapter = readFileSync(path.join(outDir, locale, 'estudos', slug), 'utf8');
      assert.ok(localizedStudies.includes(`href="./${slug}"`));
      assert.match(localizedChapter, /flowchart LR/);
      assert.match(localizedChapter, /<code>validateAnalysis<\/code>/);
      assert.match(localizedChapter, /<aside class="toc"/);
      for (const chapter of ['02-linguagens-e-principios', '03-fluxo-de-dados', '04-http-apis-e-redes', '05-interface-e-experiencia', '06-ia-mcp-e-custos', '07-scripts-ferramentas-e-testes', '08-laboratorio-e-glossario', '09-acesso-remoto-e-android', '10-identidade-e-permissoes', '11-evidencias-multimidia', '12-operacoes-e-seguranca', '13-backup-e-continuidade']) {
        assert.ok(localizedStudies.includes(`href="./${chapter}.html"`));
        const study = readFileSync(path.join(outDir, locale, 'estudos', chapter + '.html'), 'utf8');
        assert.ok(study.includes('<html lang="' + locale + '">'));
      }
      const continuity = readFileSync(path.join(outDir, locale, 'estudos/13-backup-e-continuidade.html'), 'utf8');
      assert.ok(continuity.includes('href="./03-fluxo-de-dados.html"'));

      for (const alternate of ['pt-BR', 'en', 'es']) {
        assert.ok(localizedChapter.includes(`rel="alternate" hreflang="${alternate}"`));
      }

    }

    const home = readFileSync(path.join(outDir, 'index.html'), 'utf8');
    const studies = readFileSync(path.join(outDir, 'estudos', 'index.html'), 'utf8');
    const demo = readFileSync(path.join(outDir, 'demonstracao', 'index.html'), 'utf8');
    assert.match(demo, /href="#diagnostico-local"/);
    const diagnosis = demo.match(/<section [^>]*id="diagnostico-local"[\s\S]*?<\/section>/)?.[0];
    assert.ok(diagnosis, 'Faltou explicar a Operação local na demonstração');
    assert.match(diagnosis, /capturas da própria interface desktop/);
    assert.match(diagnosis, /painel administrativo fica separado/);
    for (const label of ['Monitoramento', 'Diagnóstico', 'Armazenamento e fila', 'Inspetor HTTP', 'Gráfico e rotas', 'Segurança', 'Usuários e permissões']) {
      assert.ok(diagnosis.includes('>' + label + '</button>'), 'Faltou a área: ' + label);
    }
    const views = [...diagnosis.matchAll(/<img src="\.\.\/assets\/demo-grupo\/(ops-pc-[a-z-]+\.webp)" width="1440" height="(\d+)"/g)];
    assert.equal(views.length, 7);
    assert.equal(new Set(views.map(([, file]) => file)).size, 7);
    for (const [, file, height] of views) {
      const image = readFileSync(path.join(outDir, 'assets', 'demo-grupo', file));
      assert.deepEqual(webpDimensions(image), [1440, Number(height)], `Dimensões incorretas em ${file}`);
    }
    assert.doesNotMatch(diagnosis, /<(?:video|script|iframe|form)\b|\/api\/|type="(?:password|email)"/i, 'A galeria não carrega o console nem recebe credenciais.');
    for (const [, target] of diagnosis.matchAll(/(?:src|href)="([^"]+)"/g))
      assert.match(target, /^\.\.\/assets\/demo-grupo\/ops-pc-[a-z-]+\.webp$/);
    const opsDemo = readFileSync(path.join(outDir, 'assets', 'demo-ops.js'), 'utf8');
    assert.match(demo, /src="\.\.\/assets\/demo-ops\.js\?[^"]+"/);
    assert.doesNotMatch(home + studies, /demo-ops\.js/);
    assert.doesNotMatch(opsDemo, /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|document\.cookie)\b|\/api\//, 'A simulação não usa rede nem guarda dados.');
    assert.match(home, /href="\.\/demonstracao\/">Ver a Central em ação/);
    assert.match(demo, /Demonstração<\/a>/);
    assert.match(demo, /Não é app nativo para iOS/);
    assert.equal((demo.match(/<video(?: class="[^"]+")? controls playsinline preload="none"/g) || []).length, 2);
    assert.match(demo, /escritório fictício/);
    assert.match(demo, /Envio intencional/);
    assert.match(demo, /protótipo, não uma integração pronta/);
    assert.match(demo, /1 pacote ZIP com o contexto, as evidências selecionadas e o prompt/);
    assert.match(demo, /Minuta · aguardando revisão/);
    assert.doesNotMatch(demo, /\bautoplay\b|href="[^"]*(?:configuracao|operacao)|\/api\//i);
    const media = path.join(outDir, 'assets', 'demo-grupo');
    assert.equal(readdirSync(media).length, 27);
    assert.ok(existsSync(path.join(media, "pc-entrada.png")));
    assert.equal(files.filter(file => file.endsWith(".mp4")).length, 6);
    for (const variant of ['fluxo-central', 'fluxo-central-mobile']) {
      assert.match(demo, new RegExp(variant + '\\.mp4'));
      assert.equal(readFileSync(path.join(media, variant + '.mp4')).subarray(4, 8).toString(), 'ftyp');
    }
    assert.match(readFileSync(path.join(media, 'fluxo-central.vtt'), 'utf8'), /^WEBVTT\s/);
    const timingPattern = /\d{2}:\d{2}:\d{2}\.\d{3} --> \d{2}:\d{2}:\d{2}\.\d{3}/g;
    const timings = readFileSync(path.join(media, 'fluxo-central.vtt'), 'utf8').match(timingPattern);
    for (const locale of ['en', 'es']) {
      const captions = readFileSync(path.join(media, `fluxo-central.${locale}.vtt`), 'utf8');
      assert.match(captions, /^WEBVTT\s/);
      assert.deepEqual(captions.match(timingPattern), timings);
      assert.equal(demo.split(`srclang="${locale}"`).length - 1, 2);
      const localizedDemo = readFileSync(path.join(outDir, locale, 'demonstracao/index.html'), 'utf8');
      assert.equal(localizedDemo.split(`srclang="${locale}"`).length - 1, 2);
      const localizedMedia = path.join(media, locale);
      assert.equal(readdirSync(localizedMedia).length, 22);
      for (const variant of ['fluxo-central', 'fluxo-central-mobile']) {
        assert.match(localizedDemo, new RegExp(`/${locale}/${variant}\\.mp4`));
        assert.equal(readFileSync(path.join(localizedMedia, variant + '.mp4')).subarray(4, 8).toString(), 'ftyp');
      }

    }
    assert.match(home, /id="arch-tabs"/);
    assert.match(home, /class="hero galaxy"/);
    assert.match(home, /orbit-visual/);
    assert.match(home, /assets\/architecture\.js/);
    assert.match(home, /EXEMPLO ESTÁTICO · DADOS FICTÍCIOS/);
    assert.match(home, /GET \/api\/exemplo\/chamados/);
    assert.match(home, /198\.51\.100\.24/);
    assert.match(home, /https:\/\/github\.com\/leodah20\/runavolt-blog-publico/);
    assert.match(studies, /data-post-search/);
    assert.match(studies, /class="page-hero galaxy"/);
    assert.match(studies, /Ordem recomendada por matéria/);
    assert.match(studies, /class="study-reading"/);
    assert.equal((studies.match(/class="post-card"/g) || []).length, result.chapters);
    for (const track of ['base', 'produto', 'operacao']) {
      assert.ok(studies.includes(`data-study-track="${track}"`));
      assert.ok(studies.includes(`data-track="${track}"`));
      const group = studies.split(`data-track-section="${track}"`)[1].split('</section>')[0];
      assert.match(group, /<h3.+data-track-count>/);
      const chapterTracks = [...group.matchAll(/data-post data-track="([^"]+)"/g)].map(match => match[1]);
      assert.ok(chapterTracks.length > 0 && chapterTracks.every(value => value === track));
    }

    for (const file of htmlFiles) {
      const html = readFileSync(file, 'utf8');
      assert.doesNotMatch(html, /\{\{|\}\}/, `${path.basename(file)} manteve placeholder`);
      assert.doesNotMatch(html, /<script[^>]+src="https?:/i, `${path.basename(file)} carrega script externo`);
      assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="https?:/i, `${path.basename(file)} carrega estilo externo`);
      assert.doesNotMatch(html, /https?:\/\/[^"'\s<>]+\.(?:ngrok-free\.dev|ts\.net)|127\.0\.0\.1:(?:8767|8773|8789)/i);
      assertInternalLinksExist(file, html);
      assert.match(html, /data-light-field/, `${path.basename(file)} ficou sem o banner visual`);
    }

    for (const chapter of readdirSync(path.join(outDir, 'estudos')).filter(file => /^\d{2}-.*\.html$/.test(file))) {
      const html = readFileSync(path.join(outDir, 'estudos', chapter), 'utf8');
      assert.match(html, /<section class="article-header" data-light-field>/, `${chapter} sem Campo Vivo`);
      assert.match(html, /class="article-toc"/, `${chapter} sem sumário`);
      assert.match(html, /class="article-nav"/, `${chapter} sem navegação entre capítulos`);
      assert.match(html, /https:\/\/github\.com\/leodah20\/runavolt-blog-publico/, `${chapter} sem link para o blog público`);
    }

    const httpChapter = readFileSync(path.join(outDir, 'estudos', '04-http-apis-e-redes.html'), 'utf8');
    assert.match(httpChapter, /caminhos abaixo são fictícios/);
    assert.match(httpChapter, /language-mermaid/);
    assert.match(httpChapter, /Origem → destino/);
    assert.match(httpChapter, /assets\/vendor\/mermaid\/mermaid\.min\.js/);
    assert.match(httpChapter, /assets\/mermaid-init\.js/);
    for (const filename of readdirSync(path.join(outDir, 'estudos')).filter(name => name.endsWith('.html'))) {
      const html = readFileSync(path.join(outDir, 'estudos', filename), 'utf8');
      const diagrams = html.match(/class="diagram-source"/g)?.length ?? 0;
      assert.equal(html.match(/class="diagram-viewer"/g)?.length ?? 0, diagrams, filename);
      assert.equal(html.match(/class="diagram-button diagram-open" aria-haspopup="dialog" hidden/g)?.length ?? 0, diagrams, filename);
      assert.equal(html.match(/class="diagram-button diagram-open"[^>]*>[^<]*<\/button><div class="diagram-canvas">/g)?.length ?? 0, diagrams, filename);
      assert.equal(html.match(/class="diagram-button diagram-fit" aria-pressed="false"/g)?.length ?? 0, diagrams, filename);
    }

    const architectureChapter = readFileSync(path.join(outDir, 'estudos', '01-negocio-e-arquitetura.html'), 'utf8');
    assert.match(architectureChapter, /class="diagram"/);
    assert.match(architectureChapter, /class="diagram-source"/);
    assert.doesNotMatch(architectureChapter, /Diagrama Mermaid · acompanhe pela leitura textual/);

    const chapterWithoutDiagram = readFileSync(path.join(outDir, 'estudos', '02-linguagens-e-principios.html'), 'utf8');
    assert.doesNotMatch(chapterWithoutDiagram, /mermaid\.min\.js/);

    assert.ok(existsSync(path.join(outDir, 'assets', 'vendor', 'mermaid', 'mermaid.min.js')));
    assert.ok(existsSync(path.join(outDir, 'assets', 'vendor', 'mermaid', 'LICENSE')));
    assert.ok(existsSync(path.join(outDir, 'assets', 'mermaid-init.js')));
    assert.ok(existsSync(path.join(outDir, 'assets', 'orbit.svg')));
    assert.ok(existsSync(path.join(outDir, 'assets', 'aurora.svg')));

    const architectureScript = readFileSync(path.join(outDir, 'assets', 'architecture.js'), 'utf8');
    const siteScript = readFileSync(path.join(outDir, 'assets', 'site.js'), 'utf8');
    const mermaidInit = readFileSync(path.join(outDir, 'assets', 'mermaid-init.js'), 'utf8');
    assert.doesNotMatch(architectureScript, /\bfetch\s*\(|XMLHttpRequest/);
    for (const file of [...htmlFiles, path.join(outDir, 'assets', 'architecture.js')]) {
      const content = readFileSync(file, 'utf8');
      assert.doesNotMatch(content, /\/api\/(?:cases|status|month|assistant|connect|select|pause|questions|context|history|chat|show)(?=\/|\b)/, `${path.basename(file)} expõe caminho real`);
    }
    assert.match(architectureScript, /Android e HTTPS/);
    assert.match(architectureScript, /Backup e continuidade/);
    assert.doesNotMatch(architectureScript, /(?:ngrok-free\.dev|\.ts\.net|127\.0\.0\.1:\d+)/i);
    assert.doesNotMatch(siteScript, /\bfetch\s*\(|XMLHttpRequest/);
    assert.doesNotMatch(mermaidInit, /\bfetch\s*\(|XMLHttpRequest/);
    assert.doesNotMatch(mermaidInit, /https?:\/\//);
    assert.match(mermaidInit, /flowchart: \{[^}]*htmlLabels: false/, 'Os rótulos dos fluxogramas devem acompanhar as dimensões do SVG.');
    assert.match(httpChapter, /mermaid-init\.js\?v=20261206-svg-labels/);

    const retired = new RegExp(['wh' + 'ats' + '[ -]?app', 'zab' + 'bix', 'pa' + 'bx', 'cf' + 'tv', 'sd' + 'ai', 'galeria norte', 'invenzi'].join('|'), 'i');
    for (const file of files.filter(file => /\.(?:html|vtt|svg|js|xml)$/.test(file) && !file.includes(path.sep + 'vendor' + path.sep))) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), retired, path.basename(file) + ' contém referência ao cenário retirado');
    }

    const sitemap = readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8');
    assert.equal((sitemap.match(/<url>/g) || []).length, result.pages - 1);
    assert.match(sitemap, /https:\/\/leodah20\.github\.io\/runavolt-blog-publico\/demonstracao\//);
    assert.match(sitemap, /https:\/\/leodah20\.github\.io\/runavolt-blog-publico\/portfolio\//);
    assert.match(readFileSync(path.join(outDir, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/leodah20\.github\.io\/runavolt-blog-publico\/sitemap\.xml/);
    assert.match(sitemap, /https:\/\/leodah20\.github\.io\/runavolt-blog-publico\/estudos\//);
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
});
