(function () {
  var $ = function (id) { return document.getElementById(id); };
  var set = function (id, value) {
    if (!value) return;
    $(id).textContent = value;
    $(id).parentNode.hidden = false;
  };
  // hazard: never write a Cloudflare token literally in this file; Cloudflare would replace it here too and break the script.
  var pending = function (el) { return /^\s*::\w+::\s*$/.test(el.textContent); };

  var onCloudflare = !pending($('ray'));
  if (!onCloudflare) $('ray').textContent = 'Não informado nesta resposta';
  ['ip', 'pais'].forEach(function (id) { if (pending($(id))) $(id).parentNode.hidden = true; });
  var box = $('caixa');
  if (box && pending(box)) box.parentNode.hidden = true;

  var now = new Date();
  var zone = -now.getTimezoneOffset();
  var pad = function (n) { return ('0' + n).slice(-2); };
  var offset = 'UTC' + (zone < 0 ? '-' : '+') + pad(Math.floor(Math.abs(zone) / 60)) + ':' + pad(Math.abs(zone) % 60);
  set('hora', now.toLocaleString('pt-BR') + ' (' + offset + ')');
  set('utc', now.toISOString());

  // why: query strings may carry session or password-reset tokens, and this text is sent to support by e-mail and WhatsApp.
  set('url', location.host + location.pathname);
  try {
    var from = new URL(document.referrer);
    set('origem', from.host + from.pathname);
  } catch (e) {}
  set('navegador', navigator.userAgent);

  var entry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (entry && entry.responseStatus) set('status', 'HTTP ' + entry.responseStatus);

  function report() {
    var lines = [document.title.split(' | ')[0]];
    document.querySelectorAll('.rastreio dl > div').forEach(function (row) {
      if (!row.hidden) lines.push(row.children[0].textContent + ': ' + row.children[1].textContent.trim());
    });
    return lines.join('\n');
  }

  function links() {
    var text = report();
    var mail = $('email');
    mail.href = 'mailto:suporte' + '@' + 'objetivasoftware.com.br?subject=' +
      encodeURIComponent(document.title.split(' | ')[0] + ' - Ray ID ' + $('ray').textContent.trim()) +
      '&body=' + encodeURIComponent('\n\n' + text.replace(/\n/g, '\r\n'));
    $('whats').href = 'https://api.whatsapp.com/send?phone=5554984311069&text=' + encodeURIComponent(text);
  }
  links();

  if (onCloudflare && window.fetch) {
    fetch('/cdn-cgi/trace', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (text) {
        var t = {};
        text.split('\n').forEach(function (l) { var i = l.indexOf('='); if (i > 0) t[l.slice(0, i)] = l.slice(i + 1); });
        set('colo', /^[A-Z]{3}$/.test(t.colo) && t.colo);
        set('protocolo', t.colo && [(t.http || '').toUpperCase(), t.tls].filter(Boolean).join(' / '));
        links();
      })
      .catch(function () {});
  }

  var copy = $('copiar');
  copy.hidden = false;
  function done(ok) {
    $('aviso').textContent = copy.textContent = ok ? 'Dados copiados' : 'Não foi possível copiar';
    setTimeout(function () { copy.textContent = 'Copiar dados'; }, 2500);
  }
  function legacyCopy() {
    var area = document.createElement('textarea');
    area.value = report();
    area.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    area.remove();
    copy.focus();
    done(ok);
  }
  copy.onclick = function () {
    if (!navigator.clipboard) return legacyCopy();
    navigator.clipboard.writeText(report()).then(function () { done(true); }, legacyCopy);
  };

  document.querySelectorAll('[data-acao]').forEach(function (b) {
    b.hidden = false;
    b.onclick = function () { b.dataset.acao === 'back' ? history.back() : location.reload(); };
  });
})();
