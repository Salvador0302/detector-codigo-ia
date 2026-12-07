/* Capa 0 — Analizador estático de reglas (sin IA).
 * Autor: Salvador Barrionuevo (SI806, UNI FIIS). Funciona en el navegador y en Node.
 * Devuelve: lenguaje, índice de señales de IA (0-100), señales, errores probables y malas prácticas.
 * Reglas congeladas el 07/12/2026 antes de evaluar el corpus. */
(function (root) {
  'use strict';

  const ES_WORDS = new Set(('el la los las un una de del que para por con sin como pero si no es son esta este estos ' +
    'valor numero número suma resta resultado lista arreglo cadena texto nombre edad mayor menor contador ' +
    'promedio total entrada salida ingrese ingresa ingresar imprimir mostrar calcular verificar ' +
    'inicio fin datos dato persona usuario clave error opcion opción mensaje cantidad precio').split(' '));
  const BUILTINS_PY = new Set(['list', 'dict', 'str', 'int', 'id', 'input', 'max', 'min', 'sum', 'type', 'len', 'set', 'map', 'filter', 'object', 'file', 'format', 'hash', 'iter', 'next', 'range', 'sorted', 'tuple', 'bytes', 'all', 'any']);
  const LOOP_VARS = new Set(['i', 'j', 'k', 'n', 'm', 'x', 'y', '_', 'e', 'a', 'b']);

  function detectLang(code) {
    if (/^\s*(def |class \w+\s*(\(|:)|import \w+|from \w+(\.\w+)* import )/m.test(code) && !/;\s*$/m.test(code.split('\n').slice(0, 30).join('\n'))) return 'python';
    if (/\busing System\b|\bnamespace \w+|\bConsole\.Write|\bpublic (static )?(async )?\w+<?\w*>? \w+\s*\(.*\)\s*$/m.test(code) && /\bConsole\.|using System|namespace /.test(code)) return 'csharp';
    if (/\b(public|private|protected)\s+(static\s+)?(final\s+)?[\w<>\[\]]+\s+\w+\s*\(|System\.out\.|import java\.|\bclass \w+\s*(extends|implements|\{)/.test(code)) return 'java';
    if (/;\s*$/m.test(code) && /\bnew [A-Z]\w*\(|\.equals\w*\(|\bString\b|\bcatch\s*\(\w+ \w+\)|\bnull\b|\bcase [\w.]+:/.test(code) && !/\b(function|let|const)\b|=>/.test(code)) return 'java';
    if (/\b(function|const|let|var)\b|=>|console\.log/.test(code)) return 'javascript';
    if (/\bdef \w+\(|print\(/.test(code)) return 'python';
    return 'otro';
  }

  // Separa código y comentarios línea a línea (aprox., suficiente para heurísticas).
  function splitLines(code, lang) {
    const lines = code.replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let inBlock = false, inDoc = false, docQuote = '';
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = lines[idx];
      const t = raw.trim();
      let kind = 'code', comment = '', codePart = raw;
      if (lang === 'python') {
        if (inDoc) { kind = 'doc'; comment = t; codePart = ''; if (t.includes(docQuote)) inDoc = false; }
        else if (/^("""|''')/.test(t)) { kind = 'doc'; comment = t; codePart = ''; docQuote = t.slice(0, 3); const rest = t.slice(3); if (!rest.includes(docQuote)) inDoc = true; }
        else if (t.startsWith('#')) { kind = 'comment'; comment = t.slice(1).trim(); codePart = ''; }
        else { const m = raw.match(/^(.*?)\s#\s?(.*)$/); if (m && !/["']/.test(m[1].slice(m[1].lastIndexOf('#') + 1)) && (m[1].split('"').length % 2 === 1) && (m[1].split("'").length % 2 === 1)) { codePart = m[1]; comment = m[2]; kind = 'code+comment'; } }
      } else {
        if (inBlock) { kind = t.startsWith('*') || t.startsWith('/**') ? 'doc' : 'comment'; comment = t.replace(/^\/?\*+\/?/, '').trim(); codePart = ''; if (t.includes('*/')) inBlock = false; }
        else if (t.startsWith('/*')) { kind = t.startsWith('/**') ? 'doc' : 'comment'; comment = t.replace(/^\/\*+/, '').replace(/\*\/$/, '').trim(); codePart = ''; if (!t.includes('*/')) inBlock = true; }
        else if (t.startsWith('///')) { kind = 'doc'; comment = t.slice(3).trim(); codePart = ''; }
        else if (t.startsWith('//')) { kind = 'comment'; comment = t.slice(2).trim(); codePart = ''; }
        else { const m = raw.match(/^(.*?[;{}),])\s*\/\/\s?(.*)$/); if (m && (m[1].split('"').length % 2 === 1)) { codePart = m[1]; comment = m[2]; kind = 'code+comment'; } }
      }
      if (!t) kind = 'blank';
      out.push({ n: idx + 1, raw, t, kind, comment, code: codePart });
    }
    return out;
  }

  function words(s) { return (s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[a-záéíóúñ]{3,}/g) || []); }
  function identifiers(code, lang) {
    const kw = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null ' +
      'def elif except lambda nonlocal global pass raise yield with as from in is not and or None True False print self async await ' +
      'using namespace var string bool decimal object out ref readonly get set foreach let function const undefined typeof console log System out println String Integer Math Scanner List ArrayList Arrays main args len range').split(' '));
    const ids = (code.replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/g, '').match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || []).filter(w => !kw.has(w));
    return ids;
  }

  function analyze(code, opts) {
    opts = opts || {};
    const lang = opts.lang || detectLang(code);
    const L = splitLines(code, lang);
    const codeLines = L.filter(l => l.kind === 'code' || l.kind === 'code+comment');
    const commentLines = L.filter(l => l.kind === 'comment' || l.kind === 'doc' || l.kind === 'code+comment');
    const codeOnly = L.map(l => (l.kind === 'code' || l.kind === 'code+comment') ? l.code : '').join('\n');
    const signals = [], errors = [], practices = [];
    const sig = (dir, w, name, why, line) => signals.push({ dir, w, name, why, line });
    const err = (sev, name, why, line, fix) => errors.push({ sev, name, why, line, fix });
    const bad = (cat, name, why, line, fix) => practices.push({ cat, name, why, line, fix });
    const nCode = Math.max(1, codeLines.length);

    // ================= AUTORÍA =================
    const density = commentLines.length / nCode;
    if (density >= 0.45) sig('ia', 2, 'Densidad de comentarios muy alta', `${commentLines.length} líneas de comentario por ${codeLines.length} de código (${Math.round(density * 100)} %)`);
    else if (density >= 0.25) sig('ia', 1, 'Densidad de comentarios alta', `${Math.round(density * 100)} % de comentarios respecto al código`);
    else if (density < 0.05 && nCode >= 15) sig('humano', 1, 'Casi sin comentarios', `${commentLines.length} comentarios en ${codeLines.length} líneas de código`);

    // Comentarios que repiten la línea siguiente
    let redundant = [];
    for (let i = 0; i < L.length - 1; i++) {
      if (L[i].kind !== 'comment' || /(;\s*$|\)\s*;?\s*$)/.test(L[i].comment)) continue;
      const cw = new Set(words(L[i].comment)); if (cw.size < 2 || cw.size > 9) continue;
      let j = i + 1; while (j < L.length && L[j].kind === 'blank') j++;
      if (j >= L.length || L[j].kind !== 'code') continue;
      const kw = words(L[j].code); const hits = kw.filter(w => cw.has(w) || cw.has(w.replace(/s$/, ''))).length;
      if (hits >= 2 || (hits >= 1 && cw.size <= 3)) redundant.push(L[i]);
    }
    if (redundant.length >= 3) sig('ia', 2, 'Comentarios que repiten el código', `${redundant.length} comentarios describen la línea siguiente, p. ej. «${redundant[0].comment.slice(0, 60)}»`, redundant[0].n);
    else if (redundant.length >= 1) sig('ia', 1, 'Comentario que repite el código', `«${redundant[0].comment.slice(0, 60)}»`, redundant[0].n);

    // Documentación estructurada
    const docTxt = L.filter(l => l.kind === 'doc').map(l => l.comment).join('\n');
    const structTags = (docTxt.match(/@param|@return|@throws|<param |<returns>|<summary>|\bArgs:|\bReturns:|\bRaises:|\bParameters\b|\bExample[s]?:/g) || []).length;
    // funciones y cuántas tienen doc
    let fnCount = 0, fnDocumented = 0, trivialDocumented = 0, fnLens = [];
    const fnRe = lang === 'python' ? /^\s*def \w+\s*\(/ : /^\s*(public|private|protected|internal|static|final|async|override|virtual|\s)*[\w<>\[\],\s]+\s+\w+\s*\([^;]*\)\s*(throws [\w, .]+)?\s*\{?\s*$/;
    for (let i = 0; i < L.length; i++) {
      if (!(L[i].kind === 'code' && fnRe.test(L[i].raw)) || /^\s*(if|for|while|switch|catch|else|return|new)\b/.test(L[i].t)) continue;
      fnCount++;
      // largo
      let len = 0;
      if (lang === 'python') { const ind = L[i].raw.match(/^\s*/)[0].length; let j = i + 1; while (j < L.length && (L[j].kind === 'blank' || L[j].raw.match(/^\s*/)[0].length > ind)) { if (L[j].kind === 'code') len++; j++; } }
      else { let depth = 0, started = false; for (let j = i; j < L.length; j++) { const c = L[j].code; for (const ch of c) { if (ch === '{') { depth++; started = true; } else if (ch === '}') depth--; } if (j > i && L[j].kind === 'code') len++; if (started && depth <= 0) break; } }
      fnLens.push(len);
      let documented = false;
      if (lang === 'python') { let j = i + 1; while (j < L.length && L[j].kind === 'blank') j++; documented = j < L.length && L[j].kind === 'doc'; }
      else { let j = i - 1; while (j >= 0 && (L[j].kind === 'blank' || /^\s*@\w+/.test(L[j].t))) j--; documented = j >= 0 && (L[j].kind === 'doc' || L[j].kind === 'comment'); }
      if (documented) { fnDocumented++; if (len <= 4) trivialDocumented++; }
    }
    if (fnCount >= 2 && fnDocumented / fnCount >= 0.8) sig('ia', 2, 'Todas las funciones documentadas', `${fnDocumented} de ${fnCount} funciones o métodos traen documentación`);
    if (trivialDocumented >= 2) sig('ia', 1, 'Documentación en métodos triviales', `${trivialDocumented} métodos de 4 líneas o menos tienen su propio bloque de documentación`);
    if (structTags >= 4) sig('ia', 1, 'Documentación con plantilla', `${structTags} etiquetas tipo @param/@return o Args:/Returns:`);

    // Caracteres tipográficos raros en comentarios (típicos de LLM)
    const typo = commentLines.find(l => /[→✓✔✗—–“”…•]|[\u{1F300}-\u{1FAFF}]/u.test(l.comment));
    if (typo) sig('ia', 1, 'Tipografía de chatbot en comentarios', `Flechas, rayas largas o emojis: «${typo.comment.slice(0, 50)}»`, typo.n);

    // Separadores de sección
    const seps = commentLines.filter(l => /^[-=#*]{4,}|^(-{3,}|={3,}).*(-{3,}|={3,})$|^#{0,2}\s*(Step|Paso)\s*\d/i.test(l.comment)).length;
    if (seps >= 2) sig('ia', 1, 'Comentarios separadores o “Paso N”', `${seps} comentarios separan el código en secciones`);

    // Demo de uso
    const demo = L.find(l => /if __name__ == ["']__main__["']/.test(l.t) || /(Example usage|Ejemplo de uso|Demo|Test the)/i.test(l.comment));
    if (demo && /Example usage|Ejemplo de uso|Demo|Test the/i.test(demo.comment || '')) sig('ia', 1, 'Bloque de “ejemplo de uso”', `«${(demo.comment || demo.t).slice(0, 50)}»`, demo.n);

    // Idioma
    const allTxt = commentLines.map(l => l.comment).join(' ') + ' ' + identifiers(codeOnly, lang).join(' ') + ' ' + (code.match(/"[^"\n]*"/g) || []).join(' ');
    const ws = words(allTxt); const es = ws.filter(w => ES_WORDS.has(w)).length;
    if (ws.length >= 20 && es === 0) sig('ia', 1, 'Todo en inglés', `Identificadores, comentarios y textos sin ninguna palabra en español (${ws.length} palabras revisadas)`);
    if (es >= 2 && es / Math.max(1, ws.length) < 0.6) sig('humano', 1, 'Mezcla de español e inglés', `${es} palabras en español junto a identificadores en inglés`);

    // Identificadores
    const ids = identifiers(codeOnly, lang);
    const uniq = [...new Set(ids)];
    if (uniq.length >= 6) {
      const avg = uniq.reduce((a, w) => a + w.length, 0) / uniq.length;
      const shortNonLoop = uniq.filter(w => w.length <= 2 && !LOOP_VARS.has(w));
      if (avg >= 9) sig('ia', 1, 'Nombres largos y descriptivos', `Longitud media de identificadores: ${avg.toFixed(1)} caracteres`);
      if (shortNonLoop.length >= 3) sig('humano', 2, 'Nombres cortos o abreviados', `Identificadores como ${shortNonLoop.slice(0, 5).join(', ')}`);
      else if (avg <= 5) sig('humano', 1, 'Nombres muy cortos', `Longitud media de identificadores: ${avg.toFixed(1)} caracteres`);
    }

    // Rastro humano
    const todo = commentLines.find(l => !/;\s*$/.test(l.comment) && /\b(TODO|FIXME|XXX|HACK)\b|\bprueba\b|\btest\b.*\d|ojo|no se|no sé|funciona\?|por si acaso/i.test(l.comment));
    if (todo) sig('humano', 2, 'Notas personales o pendientes', `«${todo.comment.slice(0, 50)}»`, todo.n);
    const author = commentLines.find(l => /@author\s+\S|\bcreated by\b|\bautor\b/i.test(l.comment));
    if (author) sig('humano', 1, 'Firma de autor', `«${author.comment.slice(0, 50)}»`, author.n);
    const commented = commentLines.filter(l => l.kind === 'comment' && /(;\s*$|\)\s*;?\s*$|^\s*(System\.out|Console\.|print\(|return\b|if\s*\(|for\s*\(|int |String |var |let |def ))/.test(l.comment));
    if (commented.length >= 1) { sig('humano', 1, 'Código comentado (depuración)', `«${commented[0].comment.slice(0, 50)}»`, commented[0].n); }

    // Estilo de llaves / sangría inconsistente
    if (lang !== 'python') {
      const sameLine = codeLines.filter(l => /\)\s*\{\s*$|\belse\s*\{\s*$/.test(l.code)).length;
      const nextLine = codeLines.filter(l => /^\s*\{\s*$/.test(l.code)).length;
      if (sameLine >= 2 && nextLine >= 2) sig('humano', 1, 'Estilo de llaves mezclado', `${sameLine} llaves en la misma línea y ${nextLine} en línea aparte`);
    }
    const indents = codeLines.map(l => l.raw.match(/^[ \t]*/)[0]).filter(s => s.length);
    const tabs = indents.filter(s => s.includes('\t')).length, spaces = indents.filter(s => !s.includes('\t')).length;
    if (tabs >= 2 && spaces >= 2) sig('humano', 1, 'Sangría mezclada (tabs y espacios)', `${tabs} líneas con tab y ${spaces} con espacios`);
    if (lang !== 'python') {
      const brace = L.filter((l, i) => (l.kind === 'code' || l.kind === 'code+comment') && (/^\s*(if|for|while)\s*\(.*\)\s*[^{;\s].*;\s*$/.test(l.code) || (/^\s*(if|for|while)\s*\(.*\)\s*$/.test(l.code) && !L.slice(i + 1).find(x => x.kind === 'code' && x.code.trim()) ?.code.trim().startsWith('{')))).length;
      if (brace >= 2) sig('humano', 1, 'if/for sin llaves', `${brace} estructuras de control sin llaves`);
    }

    // Puntaje
    const ia = signals.filter(s => s.dir === 'ia').reduce((a, s) => a + s.w, 0);
    const hu = signals.filter(s => s.dir === 'humano').reduce((a, s) => a + s.w, 0);
    const z = 0.55 * (ia - hu) - 0.3;
    const score = Math.round(100 / (1 + Math.exp(-z)));
    const verdict = (codeLines.length < 15) ? 'Indeterminado' : score >= 60 ? 'IA probable' : score <= 40 ? 'Humano probable' : 'Indeterminado';

    // ================= ERRORES Y MALAS PRÁCTICAS =================
    const C = L.map(l => (l.kind === 'code' || l.kind === 'code+comment') ? l.code : '');
    const nextCode = (i) => { let j = i + 1; while (j < L.length && !C[j].trim()) j++; return j; };
    const nextReal = (i) => { let j = nextCode(i); while (j < L.length && /^\s*[{}]\s*$/.test(C[j])) j = nextCode(j); return j; };
    const ind = (s) => (s.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length);

    if (lang === 'java' || lang === 'csharp' || lang === 'javascript') {
      const methodRet = []; // pila de tipos de retorno por método
      for (let i = 0; i < L.length; i++) {
        const c = C[i]; if (!c.trim()) continue;
        // firma de método
        const ms = c.match(/^\s*(?:(?:public|private|protected|internal|static|final|abstract|synchronized|override|virtual|async)\s+)*([\w<>\[\],?]+)\s+(\w+)\s*\([^)]*\)\s*(?:throws [\w., ]+)?\s*\{?\s*$/);
        if (ms && !/^(if|for|while|switch|catch|return|new|else)$/.test(ms[1]) && !/^(if|for|while|switch|catch)$/.test(ms[2])) {
          // buscar cuerpo
          let depth = 0, started = false, end = i, hasReturnVal = false, hasThrow = false, retVoidVal = null;
          for (let j = i; j < L.length; j++) { for (const ch of C[j]) { if (ch === '{') { depth++; started = true; } else if (ch === '}') depth--; }
            if (j > i) { if (/\breturn\s+[^;\s]/.test(C[j])) { hasReturnVal = true; if (ms[1] === 'void' && retVoidVal === null) retVoidVal = j; } if (/\bthrow\b/.test(C[j])) hasThrow = true; }
            if (started && depth <= 0) { end = j; break; } }
          if (ms[1] === 'void' && retVoidVal !== null) err('crítica', 'Método void que devuelve un valor', `${ms[2]}() es void pero hace «${C[retVoidVal].trim()}»: no compila`, retVoidVal + 1, 'Quitar el valor del return o cambiar el tipo de retorno');
          if (ms[1] !== 'void' && !/^(class|interface|enum|record|struct|namespace)$/.test(ms[1]) && ms[2] !== ms[1] && started && end > i && !hasReturnVal && !hasThrow && !/\babstract\b/.test(c) && !/^[A-Z]\w*$/.test(ms[2]) && /^(int|long|double|float|boolean|bool|String|string|char|byte|short|decimal|[A-Z][\w<>\[\]]*)$/.test(ms[1]))
            err('crítica', 'Método sin return', `${ms[2]}() declara devolver ${ms[1]} pero ninguna ruta hace return: no compila`, i + 1, `Agregar return de un ${ms[1]}`);
          // getter sin paréntesis
        }
        if (/^\s*(public|private|protected)\s+[\w<>\[\]]+\s+get\w+\s*\{/.test(c) && lang === 'java') err('crítica', 'Método sin paréntesis', 'La declaración del método no tiene () — no compila en Java', i + 1, 'Agregar () a la firma');
        // Código inalcanzable
        if (/^\s*(return\b[^;]*;|throw\b[^;]*;|break\s*;|continue\s*;)\s*$/.test(c)) {
          const j = nextCode(i); if (j < L.length && !/^\s*(\}|case\b|default\b)/.test(C[j])) err('crítica', 'Código inalcanzable', `La línea ${j + 1} nunca se ejecuta: está después de «${c.trim()}»`, j + 1, 'Eliminar la línea o moverla antes');
        }
        // == con Strings
        const sEq = c.match(/(\w+)\s*(==|!=)\s*"[^"]*"|"[^"]*"\s*(==|!=)\s*(\w+)/);
        if (sEq && lang === 'java') err('alta', 'Comparación de String con ==', `«${c.trim().slice(0, 60)}» compara referencias, no contenido`, i + 1, 'Usar .equals("…")');
        // valor de String inmutable ignorado
        const ign = c.match(/^\s*(\w+)\.(replace|replaceAll|trim|toUpperCase|toLowerCase|substring|concat|strip|Trim|Replace|ToUpper|ToLower)\s*\(.*\)\s*;\s*$/);
        if (ign) err('media', 'Resultado ignorado', `${ign[1]}.${ign[2]}() devuelve un valor nuevo que se descarta; ${ign[1]} no cambia`, i + 1, `${ign[1]} = ${ign[1]}.${ign[2]}(…);`);
        // variable sin inicializar usada
        const decl = c.match(/^\s*(?:int|long|double|float|short|byte|char|boolean|bool)\s+(\w+)\s*;\s*$/);
        if (decl) { const v = decl[1]; for (let j = i + 1; j < Math.min(L.length, i + 40); j++) { const cj = C[j]; if (new RegExp('\\b' + v + '\\s*=[^=]').test(cj) && !new RegExp('\\b' + v + '\\s*(\\+\\+|--|[+\\-*/]=)').test(cj)) break; if (new RegExp('\\b' + v + '\\b').test(cj)) { err('crítica', 'Variable sin inicializar', `«${v}» se usa en la línea ${j + 1} sin valor inicial`, j + 1, `Inicializar: ${v} = 0;`); break; } } }
        // null asignado y usado
        const nul = c.match(/^\s*[\w<>\[\]]+\s+(\w+)\s*=\s*null\s*;/);
        if (nul) { const v = nul[1]; const d0 = ind(L[i].raw); bad('Pila / variables', 'Variable inicializada en null', `«${v}» empieza en null`, i + 1, 'Declararla donde se obtiene su valor real');
          let safe = false, hasElse = false;
          for (let j = i + 1; j < Math.min(L.length, i + 80); j++) {
            if (/^\s*\}?\s*else\s*(\{|[^i]|$)/.test(C[j]) && !/else\s+if/.test(C[j])) hasElse = true;
            if (new RegExp('\\b' + v + '\\s*=[^=]').test(C[j])) { const prev = C[nextCode(j - 2) === j ? j - 1 : j - 1] || ''; const conditional = ind(L[j].raw) > d0 || /^\s*(\}?\s*else\s+)?if\b/.test(C[j]) || /^\s*(\}?\s*else\s+)?if\b.*\)\s*$/.test(prev) || /^\s*else\s*$/.test(prev); if (!conditional) { safe = true; break; } continue; }
            if (new RegExp('\\b' + v + '\\s*(!=|==)\\s*null|null\\s*(!=|==)\\s*' + v + '\\b').test(C[j]) && /\bif\b/.test(C[j]) && !/\{\s*(\/\/.*)?$/.test(C[j]) ) { safe = true; break; }
            if (new RegExp('\\b' + v + '\\.\\w').test(C[j]) && !safe) { err('alta', 'Posible NullPointerException', `«${v}» puede seguir en null cuando se usa en la línea ${j + 1}: solo se asigna dentro de try/if/case`, j + 1, `Asignar ${v} en todas las rutas (else/default) o validar antes de usarlo`); break; }
          } }
        // catch vacío
        if (/\bcatch\s*\([^)]*\)\s*\{\s*\}?\s*$/.test(c)) { const j = /\}\s*$/.test(c.replace(/^.*catch\s*\([^)]*\)\s*\{/, '')) ? i : nextCode(i); if (j === i || /^\s*\}/.test(C[j])) bad('Excepciones', 'catch vacío', 'El error se traga sin registrar ni manejar', i + 1, 'Registrar y relanzar o manejar la excepción'); }
        if (/\bcatch\s*\([^)]*\)\s*$/.test(c)) { const j = nextCode(i); const k = nextCode(j); if (/^\s*\{\s*$/.test(C[j] || '') && /^\s*\}/.test(C[k] || '')) bad('Excepciones', 'catch vacío', 'El error se traga sin registrar ni manejar', i + 1, 'Registrar y relanzar o manejar la excepción'); }
        if (/^\s*if\s*\(.*\)\s*\{\s*$/.test(c)) { const j = nextCode(i); if (/^\s*\}\s*$/.test(C[j] || '')) { const cm = L.slice(i, j + 1).map(x => x.comment).filter(Boolean).join(' '); err('alta', 'if con bloque vacío', `La condición «${c.trim().slice(0, 40)}» no hace nada${cm ? ' (solo el comentario «' + cm.slice(0, 30) + '»)' : ''}: el flujo sigue como si no se hubiera validado`, i + 1, 'Lanzar una excepción o manejar el caso dentro del if'); } }
        if (/\bcatch\s*\(\s*(Exception|Throwable|System\.Exception)\b/.test(c)) bad('Excepciones', 'catch genérico', 'Captura cualquier excepción, incluidas las que no se esperan', i + 1, 'Capturar la excepción específica');
        if (/\bcatch\b.*\{/.test(c)) { const j = nextCode(i); if (/printStackTrace\(\)|Console\.WriteLine\(\s*\w+\.Message|System\.out\.println\(\s*\w+\.getMessage/.test(C[j] || '')) bad('Logging', 'Error solo impreso en consola', 'Se imprime el error pero el programa sigue como si nada', j + 1, 'Usar un logger y decidir cómo recuperarse'); }
        // if sin llaves
        if (/^\s*(if|else if|for|while)\s*\(.*\)\s*[^{\s].*;\s*$/.test(c) || /^\s*else\s+[^{i\s].*;\s*$/.test(c)) bad('Formato', 'Estructura de control sin llaves', `«${c.trim().slice(0, 50)}»`, i + 1, 'Agregar llaves {}');
        else if (/^\s*(if|else if|for|while)\s*\(.*\)\s*$/.test(c)) { const j = nextCode(i); if (j < L.length && !/^\s*\{/.test(C[j])) bad('Formato', 'Estructura de control sin llaves', `«${c.trim().slice(0, 50)}»`, i + 1, 'Agregar llaves {}'); }
        // booleanos redundantes
        if (/(==|!=)\s*(true|false)\b|\b(true|false)\s*(==|!=)/.test(c)) bad('Decisiones de diseño', 'Comparación booleana innecesaria', `«${c.trim().slice(0, 50)}»`, i + 1, 'Usar la condición directamente: if (x) / if (!x)');
        if (/\breturn\s+true\s*;/.test(c)) { let j = nextCode(i); while (j < L.length && /^\s*\}\s*$/.test(C[j])) j = nextCode(j); const k = nextReal(j); if (/^\s*\}?\s*else\s*\{?\s*$/.test(C[j] || '') && /\breturn\s+false\s*;/.test(C[k] || '')) bad('Decisiones de diseño', 'if/else que devuelve true/false', 'El if/else se puede reemplazar por devolver la condición', i + 1, 'return condición;'); }
        // atributo público mutable
        if (/^\s*public\s+(?!static\s+final|final|const|readonly|class|interface|enum|abstract|static\s+void|void|static\s+\w+\s+\w+\s*\()[\w<>\[\],\s]+\s+\w+\s*(=[^;]*)?;\s*$/.test(c) && !/^\s*public[^=(]*\(/.test(c)) bad('Seguridad / encapsulamiento', 'Atributo público', `«${c.trim().slice(0, 50)}» expone el estado interno`, i + 1, 'Hacerlo private y exponer solo lo necesario');
        // imports
        if (/^\s*import\s+[\w.]+\.\*\s*;/.test(c)) bad('Pila / variables', 'Import con comodín', `«${c.trim()}»`, i + 1, 'Importar solo las clases usadas');
        const imp = c.match(/^\s*(?:import\s+(?:static\s+)?[\w.]*\.(\w+)|using\s+([\w.]+))\s*;/);
        if (imp) { const name = imp[1] || (imp[2] || '').split('.').pop(); const rest = codeOnly.split('\n').filter((_, k) => k !== i).join('\n');
          if (imp[1] && imp[1] !== '*' && !new RegExp('\\b' + name + '\\b').test(rest)) bad('Código no usado', 'Import sin usar', `«${c.trim()}» no se usa`, i + 1, 'Eliminar el import');
          if (imp[2] && /^System\.(Linq|Text|Collections\.Generic|Threading\.Tasks|IO)$/.test(imp[2])) { const used = { 'System.Linq': /\.(Where|Select|Any|First|OrderBy|ToList|Sum|Count)\(/, 'System.Text': /StringBuilder|Encoding/, 'System.Collections.Generic': /List<|Dictionary<|HashSet<|Queue<|Stack<|IEnumerable</, 'System.Threading.Tasks': /\bTask\b|async/, 'System.IO': /File\.|Stream|Path\./ }[imp[2]]; if (used && !used.test(rest)) bad('Código no usado', 'using sin usar', `«${c.trim()}» no se usa`, i + 1, 'Eliminar el using'); } }
        // recursos sin cerrar
        const res = c.match(/(\w+)\s*=\s*new\s+(Scanner|FileReader|BufferedReader|FileInputStream|FileWriter|PrintWriter|StreamReader|StreamWriter)\b/);
        if (res && !/\btry\s*\(|\busing\s*\(|\busing\s+var\b/.test(c) && !new RegExp('\\b' + res[1] + '\\.(close|Close|Dispose)\\(').test(codeOnly)) bad('Recursos', 'Recurso sin cerrar', `${res[2]} «${res[1]}» nunca se cierra`, i + 1, 'Usar try-with-resources / using');
        // métodos basura tipo add1
        const tw = c.match(/^\s*(?:public|private|protected|static|\s)*(?:int|long)\s+(\w+)\s*\(\s*(?:int|long)\s+(\w+)\s*\)\s*\{?\s*$/);
        if (tw) { const b1 = C[nextReal(i)] || '', b2 = C[nextReal(nextReal(i))] || ''; if (new RegExp('^\\s*' + tw[2] + '\\s*(\\+\\+|--)\\s*;').test(b1) && new RegExp('return\\s+' + tw[2] + '\\s*;').test(b2)) bad('Código no usado / basura', 'Método trivial de relleno', `${tw[1]}() solo hace ${tw[2]}++ y lo devuelve`, i + 1, `Usar ${tw[2]} + 1 directamente`); }
        // concatenación en logs
        if (/(System\.out\.print|Console\.Write)\w*\(\s*"[^"]*"\s*\+.*\+/.test(c) && /\+.*\+.*\+/.test(c)) bad('Logging', 'Mensaje armado por concatenación', `«${c.trim().slice(0, 50)}»`, i + 1, 'Usar String.format / interpolación o un logger con parámetros');
      }
      L.forEach((l, i) => { const f = C[i].match(/^\s*private\s+(?:static\s+)?(?:final\s+|readonly\s+)?[\w<>\[\]]+\s+(\w+)\s*(=[^;]*)?;\s*$/); if (f) { const uses = (codeOnly.match(new RegExp('\\b' + f[1] + '\\b', 'g')) || []).length; if (uses <= 1) bad('Código no usado', 'Campo que nunca se usa', `«${f[1]}» se declara pero no se lee ni se escribe`, i + 1, 'Eliminarlo'); } });
      // main que solo imprime
      const mainIdx = L.findIndex(l => /static\s+(void|async\s+Task)\s+[Mm]ain\s*\(/.test(C[l.n - 1]));
      if (mainIdx >= 0) { const body = []; let depth = 0, started = false; for (let j = mainIdx; j < L.length; j++) { for (const ch of C[j]) { if (ch === '{') { depth++; started = true; } else if (ch === '}') depth--; } if (j > mainIdx && C[j].trim() && !/^\s*\}\s*$/.test(C[j])) body.push(C[j]); if (started && depth <= 0) break; }
        if (body.length >= 1 && body.every(b => /System\.out\.print|Console\.Write/.test(b))) bad('Código no usado', 'main que solo imprime un mensaje', 'El punto de entrada no ejecuta ninguna lógica', mainIdx + 1, 'Quitarlo o convertirlo en una demostración o prueba real'); }
      // aritmética int que puede desbordar antes de acotar
      const clampVar = codeOnly.match(/(\w+)\s*=\s*(\w+)\s*\+\s*(\w+)\s*;[\s\S]{0,400}\1\s*>\s*\w*(Max|MAX|max|100)/);
      if (clampVar) { const ln = C.findIndex(x => new RegExp('\\b' + clampVar[1] + '\\s*=\\s*' + clampVar[2] + '\\s*\\+').test(x)); err('alta', 'Posible desbordamiento antes de acotar', `${clampVar[1]} = ${clampVar[2]} + ${clampVar[3]} se calcula en int y puede desbordar antes de compararse con el límite`, ln + 1, 'Sumar en long: (long) a + b'); }
    }

    if (lang === 'python') {
      for (let i = 0; i < L.length; i++) {
        const c = C[i]; if (!c.trim()) continue;
        if (/^\s*except\s*:/.test(c)) bad('Excepciones', 'except sin tipo', 'Captura todo, incluso KeyboardInterrupt y SystemExit', i + 1, 'except ValueError:');
        if (/^\s*except\s+(Exception|BaseException)\b/.test(c)) bad('Excepciones', 'except genérico', 'Captura cualquier excepción', i + 1, 'Capturar la excepción específica');
        if (/^\s*except\b.*:\s*(pass)?\s*$/.test(c)) { const j = nextCode(i); if (/^\s*pass\s*$/.test(C[j] || '') || /:\s*pass\s*$/.test(c)) bad('Excepciones', 'except con pass', 'El error se ignora en silencio', i + 1, 'Registrar o relanzar'); }
        if (/def \w+\(.*=\s*(\[\]|\{\}|set\(\))/.test(c)) err('alta', 'Argumento por defecto mutable', 'La lista/dict por defecto se comparte entre llamadas', i + 1, 'Usar None y crear el objeto dentro');
        if (/(==|!=)\s*None\b/.test(c)) bad('Decisiones de diseño', 'Comparación con None usando ==', `«${c.trim().slice(0, 50)}»`, i + 1, 'Usar is None / is not None');
        if (/\bis\s+(not\s+)?(\d+|"[^"]*"|'[^']*')/.test(c)) err('alta', '«is» con un literal', 'is compara identidad, no valor', i + 1, 'Usar ==');
        if (/(==|!=)\s*(True|False)\b/.test(c)) bad('Decisiones de diseño', 'Comparación booleana innecesaria', `«${c.trim().slice(0, 50)}»`, i + 1, 'Usar la condición directamente');
        if (/^\s*from\s+\S+\s+import\s+\*/.test(c)) bad('Pila / variables', 'Import con comodín', `«${c.trim()}»`, i + 1, 'Importar solo lo que se usa');
        const imp = c.match(/^\s*import\s+([\w.]+)(?:\s+as\s+(\w+))?\s*$/) || c.match(/^\s*from\s+[\w.]+\s+import\s+(\w+)(?:\s+as\s+(\w+))?\s*$/);
        if (imp) { const nm = (imp[2] || imp[1]).split('.')[0]; const rest = C.filter((_, k) => k !== i).join('\n'); if (!new RegExp('\\b' + nm + '\\b').test(rest) && !/__future__/.test(c)) bad('Código no usado', 'Import sin usar', `«${c.trim()}» no se usa`, i + 1, 'Eliminar el import'); }
        const asg = c.match(/^\s*(\w+)\s*=[^=]/); if (asg && BUILTINS_PY.has(asg[1])) bad('Pila / variables', 'Nombre que oculta una función de Python', `«${asg[1]}» reemplaza la función incorporada ${asg[1]}()`, i + 1, 'Usar otro nombre');
        if (/^\s*(return\b.*|raise\b.*|break|continue)\s*$/.test(c)) { const ind = c.match(/^\s*/)[0].length; const j = nextCode(i); if (j < L.length && C[j].match(/^\s*/)[0].length === ind && !/^\s*(elif|else|except|finally)\b/.test(C[j])) err('crítica', 'Código inalcanzable', `La línea ${j + 1} nunca se ejecuta: está después de «${c.trim()}»`, j + 1, 'Eliminar la línea o moverla antes'); }
        const ign = c.match(/^\s*(\w+)\.(replace|strip|lower|upper|title|lstrip|rstrip)\(.*\)\s*$/); if (ign) err('media', 'Resultado ignorado', `str es inmutable: ${ign[1]}.${ign[2]}() no cambia ${ign[1]}`, i + 1, `${ign[1]} = ${ign[1]}.${ign[2]}(…)`);
        if (/^\s*(if|elif|while)\b.*:\s*$/.test(c) && /\b(\w+)\s*==\s*True\b/.test(c)) { /* ya cubierto */ }
        const fopen = c.match(/(\w+)\s*=\s*open\(/); if (fopen && !/\bwith\b/.test(c) && !new RegExp('\\b' + fopen[1] + '\\.close\\(').test(codeOnly)) bad('Recursos', 'Archivo sin cerrar', `«${fopen[1]}» se abre sin with ni close()`, i + 1, 'with open(...) as f:');
        if (/^\s*if\b.*:\s*$/.test(c)) { const j = nextCode(i), k = nextCode(j), m = nextCode(k); if (/^\s*return\s+True\s*$/.test(C[j] || '') && /^\s*else\s*:\s*$/.test(C[k] || '') && /^\s*return\s+False\s*$/.test(C[m] || '')) bad('Decisiones de diseño', 'if/else que devuelve True/False', 'Se puede devolver la condición directamente', i + 1, 'return condición'); }
      }
    }
    if (lang === 'javascript') {
      L.forEach((l, i) => { const c = C[i]; if (/[^=!]==[^=]/.test(c) && !/===/.test(c)) bad('Decisiones de diseño', 'Comparación con ==', `«${c.trim().slice(0, 50)}» hace conversión de tipos`, i + 1, 'Usar ==='); if (/^\s*var\s/.test(c)) bad('Pila / variables', 'Uso de var', 'var tiene alcance de función', i + 1, 'Usar let o const'); });
    }

    // Generales
    const commentedCode = commentLines.filter(l => l.kind === 'comment' && /(;\s*$|\)\s*;?\s*$|^\s*(System\.out|Console\.|print\(|return\b|if\s*\(|for\s*\())/.test(l.comment));
    if (commentedCode.length) bad('Comentarios', 'Código comentado', `${commentedCode.length} línea(s) de código dejadas como comentario`, commentedCode[0].n, 'Borrarlas: el control de versiones guarda el historial');
    if (redundant.length) bad('Comentarios', 'Comentarios que repiten el código', `${redundant.length} comentario(s) solo describen la línea siguiente`, redundant[0].n, 'Borrarlos y dejar nombres claros');
    const longFn = fnLens.filter(n => n > 40).length; if (longFn) bad('Decisiones de diseño', 'Método demasiado largo', `${longFn} método(s) de más de 40 líneas`, null, 'Dividir en métodos más pequeños');
    let maxDepth = 0; if (lang === 'python') { codeLines.forEach(l => { const d = Math.floor(l.raw.match(/^\s*/)[0].replace(/\t/g, '    ').length / 4); maxDepth = Math.max(maxDepth, d); }); } else { let d = 0; for (const c of C) for (const ch of c) { if (ch === '{') { d++; maxDepth = Math.max(maxDepth, d); } else if (ch === '}') d--; } maxDepth -= 1; }
    if (maxDepth >= 5) bad('Decisiones de diseño', 'Anidamiento profundo', `${maxDepth} niveles de anidamiento`, null, 'Usar retornos tempranos o extraer métodos');

    // deduplicar
    const seen = new Set(); const dedup = arr => arr.filter(x => { const k = x.name + '|' + x.line; if (seen.has(k)) return false; seen.add(k); return true; });
    const E = dedup(errors).sort((a, b) => ({ 'crítica': 0, alta: 1, media: 2 }[a.sev] - { 'crítica': 0, alta: 1, media: 2 }[b.sev]) || (a.line || 0) - (b.line || 0));
    const P = dedup(practices).sort((a, b) => (a.line || 1e9) - (b.line || 1e9));
    const semaforo = E.some(e => e.sev === 'crítica' || e.sev === 'alta') ? 'ROJO' : (E.length || P.length > 5) ? 'AMARILLO' : 'VERDE';
    return { lang, lines: L.length, codeLines: codeLines.length, score, verdict, signals, errors: E, practices: P, semaforo, stats: { density, fnCount, fnDocumented, redundant: redundant.length } };
  }

  const api = { analyze, detectLang, version: '1.0.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CodeAnalyzer = api;
})(typeof window !== 'undefined' ? window : globalThis);
