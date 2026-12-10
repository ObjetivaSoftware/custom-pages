import { readFileSync, writeFileSync } from 'node:fs';
import { pages } from './pages.mjs';

const read = (name, enc = 'utf8') => readFileSync(new URL(name, import.meta.url), enc);
const font = (family, weight, file) =>
  `@font-face{font-family:${family};font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${read(`fonts/${file}`, 'base64')}) format("woff2")}`;

const fonts = [
  font('Poppins', 700, 'poppins-700.woff2'),
  font('Roboto', 300, 'roboto-300.woff2'),
  font('Roboto', 400, 'roboto-400.woff2'),
  font('Roboto', 500, 'roboto-500.woff2'),
].join('\n');

// why: Cloudflare stores each page as one standalone document, so everything has to be inlined.
const css = read('style.css').trim();
const js = read('script.js').trim();
const logo = read('logo.svg').trim();
const funnel = logo.match(/id="funil" d="([^"]+)"/)[1];
const favicon = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="80 46 106 92"><g fill="#0496ff"><path d="${funnel}"/><circle cx="113.31" cy="67.58" r="15.07"/></g></svg>`);

const button = ({ label, href, action }, i) => {
  const cls = i ? 'btn' : 'btn forte';
  return href
    ? `<a class="${cls}" href="${href}">${label}</a>`
    : `<button class="${cls}" type="button" data-acao="${action}" hidden>${label}</button>`;
};

const route = (path) => {
  const steps = [['Seu navegador', ['ok', 'Funcionando']], ['Cloudflare', path.cloudflare], ['Nosso servidor', path.server]];
  return `<ol class="trajeto" aria-label="Onde ocorreu a falha">
${steps.map(([name, [state, text]]) => `<li class="${state}"><b>${name}</b><span>${text}</span></li>`).join('\n')}
</ol>`;
};

const row = (label, id, { value = '', cls = '' } = {}) =>
  `<div${cls && ` class="${cls}"`}${value ? '' : ' hidden'}><dt>${label}</dt><dd id="${id}">${value}</dd></div>`;

const render = (p) => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0496ff">
<title>Erro ${p.code}: ${p.title} | Objetiva Software</title>
<link rel="icon" href="${favicon}">
<style>
${fonts}
${css}
</style>
</head>
<body>
${logo}
<header class="marca">
<svg class="simbolo" viewBox="84 52 98 80" aria-hidden="true"><use href="#funil"/><use class="bola" href="#bola"/></svg>
<svg class="logo" role="img" aria-label="Objetiva Software"><use href="#logo"/></svg>
<div class="chamada">
<p class="codigo${p.code > 999 ? ' longo' : ''}" aria-label="Erro ${p.code}">${p.code}</p>
<h1>${p.title}</h1>
</div>
</header>
<main>
<div class="coluna">
<p class="lead">${p.lead}</p>
<div class="acoes">
${p.actions.map(button).join('\n')}
</div>
${p.path ? route(p.path) : ''}
<section class="rastreio" aria-labelledby="t-rastreio">
<div class="topo">
<h2 id="t-rastreio">Dados para o suporte</h2>
<button class="btn" type="button" id="copiar" hidden>Copiar dados</button>
</div>
<dl>
${row('Ray ID', 'ray', { value: '::RAY_ID::', cls: 'ray largo' })}
${row('Código do erro', 'codigo', { value: String(p.code) })}
${row('Status recebido', 'status')}
${row('Diagnóstico', 'causa', { value: p.cause, cls: 'largo' })}
${row('Data e hora', 'hora')}
${row('Data e hora (UTC)', 'utc')}
${row('Endereço acessado', 'url', { cls: 'largo' })}
${row('Página anterior', 'origem', { cls: 'largo' })}
${row('Seu IP', 'ip', { value: '::CLIENT_IP::' })}
${row('País', 'pais', { value: '::GEO::' })}
${row('Data center Cloudflare', 'colo')}
${row('Protocolo', 'protocolo')}
${row('Navegador', 'navegador', { cls: 'nav largo' })}
</dl>
<span id="aviso" role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></span>
</section>
<section class="ajuda">
<h2>O que fazer agora</h2>
<ul>
${p.tips.map((t) => `<li>${t}</li>`).join('\n')}
</ul>
</section>
${p.links ? `<section class="ajuda">
<h2>Links úteis</h2>
<p class="links">
${p.links.map(([label, href]) => `<a href="${href}">${label}</a>`).join('\n')}
</p>
</section>
` : ''}<section class="contato">
<h2>Fale com o suporte</h2>
<p>E-mail: <!--email_off--><a id="email" href="mailto:suporte@objetivasoftware.com.br">suporte@objetivasoftware.com.br</a><!--/email_off--></p>
<p>WhatsApp: <a id="whats" href="https://api.whatsapp.com/send?phone=5554984311069">(54) 98431-1069</a></p>
<p>Segunda a sexta, das 8h30 às 12h e das 13h às 17h30</p>
</section>
${p.box ? `<details class="cf">
<summary>Ver diagnóstico da Cloudflare (em inglês)</summary>
<div class="caixa" id="caixa" lang="en">::${p.box}::</div>
</details>
` : ''}</div>
</main>
<script>
${js}
</script>
</body>
</html>
`;

for (const p of pages) writeFileSync(new URL(`../${p.code}.html`, import.meta.url), render(p));
console.log(`${pages.length} páginas geradas`);
