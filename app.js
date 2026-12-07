(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('data').textContent);
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function inl(s) { return s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  function md(src) {
    var L = esc(src).split('\n'), h = '', i = 0;
    while (i < L.length) {
      var l = L[i];
      if (/^\s*```/.test(l)) { var b = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) { b.push(L[i]); i++; } i++; h += '<pre><code>' + b.join('\n') + '</code></pre>'; continue; }
      if (/^\s*\|/.test(l)) { var rows = []; while (i < L.length && /^\s*\|/.test(L[i])) { rows.push(L[i]); i++; } var t = '<div class="tw" style="margin:8px 0"><table>', first = true;
        rows.forEach(function (r) { if (/^\s*\|?\s*:?-{2,}/.test(r)) return; var cs = r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|'); t += '<tr>' + cs.map(function (c) { return (first ? '<th>' : '<td>') + inl(c.trim()) + (first ? '</th>' : '</td>'); }).join('') + '</tr>'; first = false; });
        h += t + '</table></div>'; continue; }
      var hm = l.match(/^(#{1,4})\s+(.*)$/); if (hm) { h += '<h4>' + inl(hm[2]) + '</h4>'; i++; continue; }
      if (/^\s*([-*•]|\d+\.)\s+/.test(l)) { var it = []; while (i < L.length && /^\s*([-*•]|\d+\.)\s+/.test(L[i])) { it.push(L[i].replace(/^\s*([-*•]|\d+\.)\s+/, '')); i++; } h += '<ul>' + it.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + '</ul>'; continue; }
      if (!l.trim()) { i++; continue; }
      h += '<p>' + inl(l) + '</p>'; i++;
    }
    return h;
  }

  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- visor de código anotado (hero y herramienta) ---------- */
  function renderCode(box, code, notes, noteEl, opts) {
    opts = opts || {}; box.innerHTML = '';
    var ann = {}; notes.forEach(function (n) { (ann[n.line] = ann[n.line] || []).push(n); });
    var rows = {}, buttons = {}, last = null;
    function show(n) {
      var a = ann[n]; if (!a) return;
      if (last) { last.setAttribute('aria-expanded', 'false'); if (rows[last._n]) rows[last._n].classList.remove('focus'); }
      var b = buttons[n]; b.setAttribute('aria-expanded', 'true'); b._n = n; last = b; rows[n].classList.add('focus');
      noteEl.innerHTML = a.map(function (x) { return '<b>Línea ' + n + ' · ' + esc(x.label) + '.</b> ' + esc(x.text); }).join('<br>');
      if (opts.onShow) opts.onShow(n);
    }
    code.split('\n').forEach(function (txt, i) {
      var n = i + 1, a = ann[n];
      var row = document.createElement('div'); row.className = 'cl' + (a ? ' hl ' + a[0].type + (opts.pending ? ' pending' : '') : '');
      var g = document.createElement('span');
      if (a) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mark ' + a[0].type; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', a[0].label + ' en la línea ' + n); b.addEventListener('click', function () { show(n); }); g.appendChild(b); buttons[n] = b; }
      var ln = document.createElement('span'); ln.className = 'ln'; ln.textContent = n;
      var tx = document.createElement('span'); tx.className = 'tx';
      var ci = opts.lang === 'python' ? txt.indexOf('#') : txt.indexOf('//');
      if (ci >= 0 && !/["']/.test(txt.slice(0, ci))) { tx.appendChild(document.createTextNode(txt.slice(0, ci))); var c = document.createElement('span'); c.className = 'cmt'; c.textContent = txt.slice(ci); tx.appendChild(c); } else tx.textContent = txt || ' ';
      row.appendChild(g); row.appendChild(ln); row.appendChild(tx); box.appendChild(row); rows[n] = row;
    });
    return { rows: rows, show: show };
  }

  /* ---------- hero: escaneo animado ---------- */
  (function hero() {
    var box = $('hero-code'), list = $('findings'), scan = $('scan');
    var v = renderCode(box, D.c6, D.heroNotes, $('hero-note'), { pending: !RM, onShow: function (n) { list.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', +b.dataset.l === n); }); } });
    var cnt = { ai: 0, err: 0, bp: 0 };
    var items = D.heroNotes.slice().sort(function (a, b) { return a.line - b.line; });
    var lis = items.map(function (n) {
      var li = document.createElement('li'); var b = document.createElement('button'); b.type = 'button'; b.dataset.l = n.line;
      b.innerHTML = '<span class="d ' + n.type + '"></span><span>' + esc(n.text) + '</span><span class="l">L' + n.line + '</span>';
      b.addEventListener('click', function () { v.show(n.line); var r = v.rows[n.line]; box.scrollTo({ top: r.offsetTop - box.clientHeight / 3, behavior: RM ? 'auto' : 'smooth' }); });
      li.appendChild(b); list.appendChild(li); return li;
    });
    function found(i) { var n = items[i]; v.rows[n.line].classList.remove('pending'); lis[i].classList.add('in'); cnt[n.type]++; $('n-' + n.type).textContent = cnt[n.type]; }
    function finish() { var st = $('ide-status'); st.textContent = 'Listo · semáforo rojo'; st.classList.add('done'); scan.classList.remove('on'); }
    if (RM) { items.forEach(function (_, i) { found(i); }); finish(); return; }
    var total = D.c6.split('\n').length, lineH = v.rows[1].offsetHeight || 21, k = 0, t0 = null, dur = 3200;
    scan.classList.add('on');
    function step(ts) {
      if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), line = Math.floor(p * total) + 1;
      var y = v.rows[Math.min(line, total)].offsetTop; scan.style.top = (y - box.scrollTop - 38) + 'px';
      if (y - box.scrollTop > box.clientHeight * 0.7) box.scrollTop = y - box.clientHeight * 0.7;
      while (k < items.length && items[k].line <= line) { found(k); k++; }
      if (p < 1) requestAnimationFrame(step); else { while (k < items.length) { found(k); k++; } finish(); setTimeout(function () { box.scrollTo({ top: 0, behavior: 'smooth' }); }, 500); }
    }
    setTimeout(function () { requestAnimationFrame(step); }, 900);
  })();

  /* ---------- herramienta ---------- */
  var sel = $('ej');
  D.samples.forEach(function (s, i) { var o = document.createElement('option'); o.value = i; o.textContent = s.label; sel.appendChild(o); });
  sel.addEventListener('change', function () { if (sel.value !== '') $('src').value = D.samples[+sel.value].code; });
  $('clear').addEventListener('click', function () { $('src').value = ''; sel.value = ''; $('res0').classList.remove('on'); $('st0').textContent = ''; });

  function li(ul, items, f) { ul.innerHTML = ''; if (!items.length) { var e = document.createElement('li'); e.className = 'empty'; e.textContent = 'Nada detectado'; ul.appendChild(e); return; } items.forEach(function (x) { var l = document.createElement('li'); l.innerHTML = f(x); ul.appendChild(l); }); }
  $('run0').addEventListener('click', function () {
    var code = $('src').value; if (!code.trim()) { $('st0').textContent = 'Primero pega un código o elige un ejemplo.'; return; }
    var r = window.CodeAnalyzer.analyze(code);
    $('res0').classList.add('on');
    $('r-verd').innerHTML = '<b>' + esc(r.verdict) + '</b> según las reglas. Lenguaje: ' + esc(r.lang) + ', ' + r.codeLines + ' líneas de código.' + (r.codeLines < 15 ? ' Es muy corto para opinar sobre autoría.' : '');
    $('r-pin').style.left = r.score + '%';
    $('c-sig').textContent = r.signals.length; $('c-err').textContent = r.errors.length; $('c-bp').textContent = r.practices.length;
    li($('l-sig'), r.signals, function (s) { return '<span class="tag ' + (s.dir === 'ia' ? 'ai' : 'hu') + '">' + (s.dir === 'ia' ? 'IA' : 'Humano') + ' +' + s.w + '</span> <b>' + esc(s.name) + '</b><br>' + esc(s.why) + (s.line ? ' <span class="ln">L' + s.line + '</span>' : ''); });
    li($('l-err'), r.errors, function (e) { return '<span class="tag err">' + esc(e.sev) + '</span> <b>' + esc(e.name) + '</b> <span class="ln">L' + e.line + '</span><br>' + esc(e.why) + '<br><i>Corrección:</i> ' + esc(e.fix); });
    li($('l-bp'), r.practices, function (p) { return '<span class="tag bp">' + esc(p.cat) + '</span> <b>' + esc(p.name) + '</b>' + (p.line ? ' <span class="ln">L' + p.line + '</span>' : '') + '<br>' + esc(p.why) + '<br><i>Reemplazo:</i> ' + esc(p.fix); });
    $('st0').textContent = 'Semáforo de las reglas: ' + r.semaforo + '.';
    var notes = [];
    r.errors.forEach(function (e) { if (e.line) notes.push({ line: e.line, type: 'err', label: 'Error', text: e.name + ': ' + e.why }); });
    r.practices.forEach(function (p) { if (p.line) notes.push({ line: p.line, type: 'bp', label: 'Mala práctica', text: p.name + ': ' + p.why }); });
    r.signals.forEach(function (g) { if (g.line && g.dir === 'ia') notes.push({ line: g.line, type: 'ai', label: 'Señal de IA', text: g.name + ': ' + g.why }); });
    notes.sort(function (a, b) { return ({ err: 0, bp: 1, ai: 2 })[a.type] - ({ err: 0, bp: 1, ai: 2 })[b.type]; });
    $('mini-tab').textContent = 'tu código · ' + r.lang; $('mini-note').textContent = notes.length ? 'Toca una marca para ver el hallazgo de esa línea.' : 'Las reglas no marcaron líneas concretas.';
    renderCode($('mini-code'), code.replace(/\r\n?/g, '\n'), notes, $('mini-note'), { lang: r.lang });
    countUp($('r-score'), r.score, 0);
  });

  /* ---------- cadena de prompts ---------- */
  var mode = 'api', busy = false;
  document.querySelectorAll('.seg button').forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.m; document.querySelectorAll('.seg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); $('apibox').style.display = mode === 'api' ? '' : 'none'; $('run1').textContent = mode === 'api' ? 'Ejecutar los 3 prompts' : 'Generar el prompt 1'; $('manualbox').innerHTML = ''; reset(); }); });
  $('prov').addEventListener('change', function () { $('model').value = $('prov').value === 'gemini' ? D.models.gemini : D.models.anthropic; });
  function pill(n, t, c) { var p = $('p' + n); p.textContent = t; p.className = 'pill' + (c ? ' ' + c : ''); }
  function reset() { [1, 2, 3].forEach(function (n) { $('o' + n).innerHTML = ''; pill(n, 'Pendiente', ''); }); $('st1').textContent = ''; }
  function build(n, code, r1, r2) { var p = D.prompts[n - 1].text.split('{{pega aquí el código}}').join(code); if (r1 !== undefined) p = p.split('{{resultado del prompt 1}}').join(r1); if (r2 !== undefined) p = p.split('{{resultado del prompt 2}}').join(r2); return p; }
  function call(prompt) {
    var key = $('key').value.trim(), model = $('model').value.trim(), prov = $('prov').value;
    if (!key) return Promise.reject(new Error('Falta la API key.'));
    if (prov === 'gemini') return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status)); var p = (((j.candidates || [])[0] || {}).content || {}).parts || []; var t = p.map(function (x) { return x.text || ''; }).join(''); if (!t) throw new Error('El modelo no devolvió texto.'); return t; }); });
    return fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: model, max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status)); return (j.content || []).filter(function (c) { return c.type === 'text'; }).map(function (c) { return c.text; }).join(''); }); });
  }
  function copy(text, btn) { var done = function () { var t = btn.textContent; btn.textContent = 'Copiado'; setTimeout(function () { btn.textContent = t; }, 1500); }; try { navigator.clipboard.writeText(text).then(done, fb); } catch (e) { fb(); } function fb() { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { btn.textContent = 'Copia a mano'; } ta.remove(); } }
  var man = { code: '', r: [] };
  function manual(n) {
    var box = $('manualbox'); box.innerHTML = '';
    var w = document.createElement('div'); w.className = 'stage'; w.style.padding = '16px';
    var prompt = build(n, man.code, man.r[0], man.r[1]);
    w.innerHTML = '<p style="font:600 15px var(--sans);margin:0 0 6px">Paso ' + n + ' de 3</p><p class="hint" style="margin:0 0 10px">Copia el prompt ' + n + ' (ya incluye el código' + (n > 1 ? ' y las respuestas anteriores' : '') + '), pégalo en cualquier chat de IA y pega aquí la respuesta.</p>';
    var cb = document.createElement('button'); cb.type = 'button'; cb.textContent = 'Copiar prompt ' + n; cb.addEventListener('click', function () { copy(prompt, cb); }); w.appendChild(cb);
    var ta = document.createElement('textarea'); ta.style.marginTop = '12px'; ta.style.minHeight = '130px'; ta.setAttribute('aria-label', 'Respuesta de la IA para el prompt ' + n); ta.placeholder = 'Pega aquí la respuesta'; w.appendChild(ta);
    var nb = document.createElement('button'); nb.type = 'button'; nb.style.marginTop = '10px'; nb.textContent = n < 3 ? 'Guardar y pasar al prompt ' + (n + 1) : 'Guardar y ver el informe';
    nb.addEventListener('click', function () { var t = ta.value.trim(); if (!t) { ta.focus(); return; } man.r[n - 1] = t; $('o' + n).innerHTML = md(t); pill(n, 'Listo', 'ok'); if (n < 3) { pill(n + 1, 'Esperando', 'run'); manual(n + 1); } else { box.innerHTML = ''; $('st1').textContent = 'Análisis completo.'; } });
    w.appendChild(nb); box.appendChild(w);
  }
  $('run1').addEventListener('click', function () {
    var code = $('src').value; if (!code.trim()) { $('st1').textContent = 'Primero pega un código arriba.'; return; }
    if (busy) return; reset();
    if (mode === 'manual') { man.code = code; man.r = []; pill(1, 'Esperando', 'run'); manual(1); return; }
    busy = true; $('run1').disabled = true; var r = [];
    var step = function (n) {
      if (n > 3) { $('st1').textContent = 'Análisis completo.'; busy = false; $('run1').disabled = false; return; }
      pill(n, 'Analizando…', 'run'); $('st1').textContent = 'Etapa ' + n + ' de 3…';
      call(build(n, code, r[0], r[1])).then(function (t) { r.push(t); $('o' + n).innerHTML = md(t); pill(n, 'Listo', 'ok'); step(n + 1); })
        .catch(function (e) { pill(n, 'Error', 'bad'); $('o' + n).innerHTML = '<div class="errbox">' + esc(e.message || String(e)) + '</div>'; $('st1').textContent = 'Falló la llamada. Revisa la key y el modelo, o usa el modo manual.'; busy = false; $('run1').disabled = false; });
    };
    step(1);
  });

  /* ---------- demo ---------- */
  $('d1').innerHTML = md(D.demo.p1); $('d2').innerHTML = md(D.demo.p2); $('d3').innerHTML = md(D.demo.p3);
  $('before').textContent = D.c6; $('after').textContent = D.demo.after;

  /* ---------- evaluación ---------- */
  function cm(title, sub, m, extra) {
    var pct = function (x) { return (x * 100).toFixed(1) + ' %'; };
    return '<div class="cmx"><h4>' + title + '</h4><p class="sub">' + sub + '</p><table><thead><tr><th></th><th>Dice IA</th><th>Dice humano</th><th>Sin veredicto</th></tr></thead><tbody>' +
      '<tr><th>Es IA</th><td class="c good">' + m.tp + '</td><td class="c badc">' + m.fn + '</td><td class="c">' + m.indIA + '</td></tr>' +
      '<tr><th>Es humano</th><td class="c badc">' + m.fp + '</td><td class="c good">' + m.tn + '</td><td class="c">' + m.indH + '</td></tr></tbody></table>' +
      '<div class="kpis"><span>AUC <b>' + m.auc.toFixed(2) + '</b></span><span>Exactitud en los decididos <b>' + pct(m.acc) + '</b></span><span>Precisión <b>' + pct(m.prec) + '</b></span><span>Sensibilidad <b>' + pct(m.rec) + '</b></span></div>' + (extra || '') + '</div>';
  }
  $('cms').innerHTML = cm('Capa 0: reglas', 'P1 · 52 programas · reglas congeladas', D.evalRules) + cm('Prompt 1 a ciegas', 'P2 · 52 programas · archivos anónimos', D.evalLLM);

  (function strip() {
    var W = 640, H = 250, padL = 120, padR = 20, x = function (v) { return padL + (W - padL - padR) * v / 100; };
    var rows = [{ y: 60, label: 'Reglas', key: 'rule' }, { y: 180, label: 'Prompt 1', key: 'llm' }];
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Diagrama de puntos de los puntajes de autoría por grupo y método" style="font-family:IBM Plex Sans,Arial,sans-serif">';
    [0, 25, 50, 75, 100].forEach(function (t) { s += '<line x1="' + x(t) + '" x2="' + x(t) + '" y1="20" y2="' + (H - 30) + '" stroke="#E3E7EF"/><text x="' + x(t) + '" y="' + (H - 10) + '" font-size="12" fill="#6A7390" text-anchor="middle">' + t + '</text>'; });
    rows.forEach(function (r) {
      s += '<text x="0" y="' + (r.y + 4) + '" font-size="14" font-weight="600" fill="#1C2541">' + r.label + '</text>';
      [['IA', -18, '#B7791F'], ['Humano', 18, '#4A5BA8']].forEach(function (g) {
        var pts = D.points.filter(function (p) { return p.label === g[0]; }), cnt = {};
        pts.forEach(function (p) { var v = p[r.key], b = Math.round(v / 2); cnt[b] = (cnt[b] || 0) + 1; var k = cnt[b] - 1; var jy = r.y + g[1] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 5;
          s += '<circle data-dx="' + (x(50) - x(v)).toFixed(1) + '" cx="' + x(v).toFixed(1) + '" cy="' + jy + '" r="4.2" fill="' + g[2] + '" fill-opacity=".8"><title>' + esc(p.file) + ': ' + v + '</title></circle>'; });
        s += '<text x="' + (padL - 10) + '" y="' + (r.y + g[1] + 4) + '" font-size="12" fill="' + g[2] + '" text-anchor="end">' + g[0] + '</text>';
      });
    });
    s += '</svg>';
    $('strip').innerHTML = s;
  })();

  (function perfile() {
    var tb = document.querySelector('#perfile tbody');
    D.points.slice().sort(function (a, b) { return a.label.localeCompare(b.label) || a.file.localeCompare(b.file); }).forEach(function (p) {
      var tr = document.createElement('tr');
      var ok = (p.label === 'IA') === (p.llmVerdict === 'IA probable');
      tr.innerHTML = '<td><span class="tag ' + (p.label === 'IA' ? 'ai' : 'hu') + '">' + p.label + '</span></td><td><code>' + esc(p.file) + '</code></td><td class="n">' + p.rule + ' · ' + esc(p.ruleVerdict.replace(' probable', '')) + '</td><td>' + esc(p.llmVerdict.replace(' probable', '')) + ' (' + p.conf + ') ' + (ok ? '' : '✗') + '</td><td>' + esc(p.senal) + '</td>';
      tb.appendChild(tr);
    });
  })();

  /* ---------- prompts ---------- */
  D.prompts.forEach(function (p) {
    var d = document.createElement('details'); d.innerHTML = '<summary>' + esc(p.title) + '</summary>';
    var inn = document.createElement('div'); inn.className = 'in';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'alt'; b.textContent = 'Copiar prompt'; b.style.marginBottom = '10px'; b.addEventListener('click', function () { copy(p.text, b); });
    var pre = document.createElement('pre'); pre.textContent = p.text; inn.appendChild(b); inn.appendChild(pre); d.appendChild(inn); $('prompts').appendChild(d);
  });

  /* ---------- animaciones al hacer scroll ---------- */
  function countUp(el, to, dec) { if (RM) { el.textContent = to.toFixed(dec); return; } var t0 = null; function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1200); var e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(f); } requestAnimationFrame(f); }
  function onSee(el, fn, th) { if (!el) return; if (RM || !('IntersectionObserver' in window)) { fn(); return; } var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(); o.disconnect(); } }); }, { threshold: th || .35 }); o.observe(el); }
  var pf = $('pipefig'); onSee(pf, function () { pf.classList.add('play'); pf.querySelector('.pipe').classList.add('play'); });
  onSee($('aucbox'), function () { document.querySelectorAll('#aucbox .r').forEach(function (r) { var b = r.querySelector('b'), v = parseFloat(b.dataset.v); r.querySelector('.g i').style.width = (v * 100) + '%'; countUp(b, v, 2); }); });
  (function () { var cs = document.querySelectorAll('#strip circle'); if (RM) return; cs.forEach(function (c) { c.style.transform = 'translateX(' + c.getAttribute('data-dx') + 'px)'; }); onSee($('strip'), function () { cs.forEach(function (c, i) { c.style.transitionDelay = (i % 26) * 18 + 'ms'; c.style.transform = 'translateX(0)'; }); }); })();
  document.querySelectorAll('.tw, .tool, .cm, figure:not(.pipe-wrap), .compare, details').forEach(function (el) { if (RM) return; el.classList.add('reveal'); onSee(el, function () { el.classList.add('seen'); }, .08); });
  var prog = $('prog'); window.addEventListener('scroll', function () { var h = document.documentElement; prog.style.width = (100 * h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + '%'; }, { passive: true });

  /* ---------- índice activo ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('nav.toc a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); } }); }, { rootMargin: '-30% 0px -60% 0px' });
    links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
  }
})();
