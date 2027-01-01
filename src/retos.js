/* ══ Retos de los 6 laboratorios de umh3656: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {svb: ['ccf', 'error', 'afirma'], taqui: ['qrs', 'decision', 'afirma'], bradi: ['fc', 'decision', 'afirma'],
  ica: ['pp', 'perfil', 'afirma'], hta: ['pam', 'meta', 'objetivo', 'afirma'], hipo: ['pauta', 'ecls', 'afirma']};
/* tema del programa que trabaja cada plantilla */
const _T = (lab, tema) => Object.fromEntries(['pre', ...PLANTILLAS[lab]].map(p => [p, tema]));
const TEMA_PL = {svb: _T('svb', 'S1'), taqui: _T('taqui', 'T1'), bradi: _T('bradi', 'B1'), ica: _T('ica', 'I1'), hta: _T('hta', 'H1'), hipo: _T('hipo', 'P1')};

const tpl = (t, ...a) => ({t, a});                        // plantilla anidada: se rellena al pintar
const VF = v => v ? LABS.meta.vf.v : LABS.meta.vf.f;
const lista = (txts, vacio) => txts.length ? {j: txts} : vacio;
const minus = x => ({j: [x]});
function deBanco(r, banco, cats, n = 4) {
  const x = elige(r, banco), otras = mezcla(Object.keys(cats).filter(k => k !== x.k), r).slice(0, n - 1);
  return {tipo: 'om', ...om(r, cats[x.k], otras.map(k => cats[k])), a: [x.txt], solA: [x.txt, cats[x.k]], clave: [cats[x.k]], data: {i: banco.indexOf(x), k: x.k}};
}
const deAfirma = (r, lista) => { const x = elige(r, lista); return {tipo: 'vf', ok: x.v, a: [x.txt], solA: [x.txt, VF(x.v), x.por], clave: [], data: {i: lista.indexOf(x)}}; };
const dePre = (r, ops) => ({tipo: 'om', ...om(r, ops[0], ops.slice(1)), solA: [ops[0]], clave: [ops[0]]});
const deCats = (r, cats, k) => ({tipo: 'om', ...om(r, cats[k], mezcla(Object.keys(cats).filter(x => x !== k), r).slice(0, 3).map(x => cats[x])), solA: [cats[k]], clave: [cats[k]]});
const algunosDe = (r, ks, pmax) => ks.filter(() => r() < pmax);
/* busca un caso que cumpla la regla: genera hasta 400 y se queda con el primero cuyo resultado es k */
const buscaCaso = (r, gen, regla, k) => { let c; for (let i = 0; i < 400; i++) { c = gen(r); if (regla(c) === k) return c; } return c; };

/* casos coherentes */
function casoRCP(r, k) {                                  // un solo fallo, el k
  const c = {fr: entre(r, 102, 118), prof: elige(r, [5, 5.2, 5.5, 5.8, 6]), ccf: entre(r, 81, 95)};
  if (k === 'lenta') c.fr = entre(r, 70, 96); if (k === 'rapida') c.fr = entre(r, 125, 150);
  if (k === 'superficial') c.prof = elige(r, [3, 3.5, 4, 4.5]); if (k === 'profunda') c.prof = elige(r, [6.5, 7, 7.5]);
  if (k === 'pausas') c.ccf = entre(r, 45, 75);
  return c;
}
const ADV = ['shock', 'sincope', 'isquemia', 'ic'], RIESGO = ['asistolia', 'mobitz', 'completo', 'pausa'];
function casoTaqui(r, k) {
  const c = {adversos: k === 'cardioversion' ? [elige(r, ADV)] : [], ancho: k === 'tv' || k === 'experto' || (k === 'cardioversion' && r() < 0.5),
    regular: k === 'tv' || k === 'vagal' || (k === 'cardioversion' && r() < 0.6), fc: entre(r, 130, 210)};
  c.qrs = c.ancho ? elige(r, [120, 140, 160, 180]) : elige(r, [70, 80, 90, 100]);
  return c;
}
const decTaqui = c => taquicardia({adversos: c.adversos.length > 0, ancho: c.qrs >= 120, regular: c.regular});
function casoBradi(r, k) {
  const adv = k === 'atropina' || k === 'atropinaExperto', rg = k === 'experto' || k === 'atropinaExperto';
  return {fc: entre(r, 28, 48), adversos: adv ? [elige(r, ADV)] : [], riesgo: rg ? [elige(r, RIESGO)] : []};
}
const decBradi = c => bradicardia({adversos: c.adversos.length > 0, riesgo: c.riesgo.length > 0});
const CONG = ['ortopnea', 'yugular', 'crepitantes', 'edemas'], PERF = ['frias', 'oliguria', 'confusion', 'hipotension'];
function casoICA(r, k) {
  const alg = (ks, si) => si ? mezcla(ks.slice(), r).slice(0, entre(r, 1, 3)) : [];
  return {cong: alg(CONG, /Humedo/.test(k)), perf: alg(PERF, /^frio/.test(k))};
}
const HTA_SIT = Object.keys(OBJ_HTA);
function txtLista(ks, dict, nada) { return ks.length ? lista(ks.map(k => dict[k])) : nada; }

const GEN = {
  svb: {
    pre: r => dePre(r, LABS.svb.preOps),
    ccf: r => { const tot = elige(r, [60, 120, 180, 240]), seg = Math.round(tot * entre(r, 50, 95) / 100), v = redondea(ccf(seg, tot), 1);
      return {tipo: 'num', ok: v, tolAbs: 1, unidad: '%', a: [tpl(LABS.svb.ccfTxt, tot, seg)], solA: [seg, tot, num2(v)], numeros: [v], data: {seg, tot}}; },
    error: r => { const S = LABS.svb, k = elige(r, Object.keys(S.errores)), c = casoRCP(r, k), e = erroresRCP(c);
      return {...deCats(r, S.errores, e[0]), a: [tpl(S.errorTxt, c.fr, num2(c.prof), c.ccf)], data: {...c, k: e[0], n: e.length}}; },
    afirma: r => deAfirma(r, LABS.svb.afirma)
  },
  taqui: {
    pre: r => dePre(r, LABS.taqui.preOps),
    qrs: r => { const n = elige(r, [2, 2.5, 3, 3.5, 4, 4.5, 5]), v = qrsMs(n);
      return {tipo: 'num', ok: v, tolAbs: 5, unidad: 'ms', a: [tpl(LABS.taqui.qrsTxt, num2(n))], solA: [num2(n), v], numeros: [v], data: {n}}; },
    decision: r => { const T = LABS.taqui, k = elige(r, Object.keys(T.decisiones)), c = casoTaqui(r, k), d = decTaqui(c);
      return {...deCats(r, T.decisiones, d), a: [tpl(T.casoTxt, c.fc, c.qrs, c.regular ? T.ritmo.si : T.ritmo.no, c.adversos.length ? tpl(T.conTxt, minus(T.adversosTxt[c.adversos[0]])) : T.estable)], data: {...c, k: d}}; },
    afirma: r => deAfirma(r, LABS.taqui.afirma)
  },
  bradi: {
    pre: r => dePre(r, LABS.bradi.preOps),
    fc: r => { const n = elige(r, [5, 6, 7, 7.5, 8, 10]), v = redondea(fcCuadros(n), 0);
      return {tipo: 'num', ok: v, tolAbs: 1, unidad: 'lpm', a: [tpl(LABS.bradi.fcTxt, num2(n))], solA: [num2(n), v], numeros: [v], data: {n}}; },
    decision: r => { const B = LABS.bradi, k = elige(r, Object.keys(B.decisiones)), c = casoBradi(r, k), d = decBradi(c);
      return {...deCats(r, B.decisiones, d), a: [tpl(B.casoTxt, c.fc, c.adversos.length ? tpl(B.conTxt, minus(B.adversosTxt[c.adversos[0]])) : B.sinAdv, c.riesgo.length ? tpl(B.conTxt, minus(B.riesgosTxt[c.riesgo[0]])) : B.sinRiesgo)], data: {...c, k: d}}; },
    afirma: r => deAfirma(r, LABS.bradi.afirma)
  },
  ica: {
    pre: r => dePre(r, LABS.ica.preOps),
    pp: r => { const pas = entre(r, 18, 32) * 5, pad = pas - entre(r, 3, 12) * 5, v = redondea(ppProp(pas, pad), 1);
      return {tipo: 'num', ok: v, tolAbs: 1, unidad: '%', a: [tpl(LABS.ica.ppTxt, pas, pad)], solA: [pas, pad, num2(v)], numeros: [v], data: {pas, pad}}; },
    perfil: r => { const I = LABS.ica, k = elige(r, Object.keys(I.perfiles)), c = casoICA(r, k), d = perfilIC(c.cong.length > 0, c.perf.length > 0);
      return {...deCats(r, I.perfiles, d), a: [tpl(I.casoTxt, txtLista(c.cong, I.congTxt, I.ninguno), txtLista(c.perf, I.perfTxt, I.ninguno))], data: {...c, k: d}}; },
    afirma: r => deAfirma(r, LABS.ica.afirma)
  },
  hta: {
    pre: r => dePre(r, LABS.hta.preOps),
    pam: r => { const pas = entre(r, 34, 50) * 5, pad = entre(r, 18, 28) * 5, v = redondea(pam(pas, pad), 0);
      return {tipo: 'num', ok: v, tolAbs: 1, unidad: 'mmHg', a: [tpl(LABS.hta.pamTxt, pas, pad)], solA: [pad, pas, v], numeros: [v], data: {pas, pad}}; },
    meta: r => { const pas = entre(r, 40, 52) * 5, pad = entre(r, 22, 28) * 5, pct = elige(r, [20, 25]), m = pam(pas, pad), v = redondea(pamObjetivo(pas, pad, pct), 0);
      return {tipo: 'num', ok: v, tolAbs: 2, unidad: 'mmHg', a: [tpl(LABS.hta.metaTxt, pas, pad, pct)], solA: [redondea(m, 0), pct, v], numeros: [v], data: {pas, pad, pct}}; },
    objetivo: r => { const H = LABS.hta, sit = elige(r, HTA_SIT), k = OBJ_HTA[sit], pas = entre(r, 38, 48) * 5, pad = entre(r, 20, 26) * 5;
      return {...deCats(r, H.objetivos, k), a: [tpl(H.casoTxt, pas, pad, minus(H.situaciones[sit]))], data: {sit, k}}; },
    afirma: r => deAfirma(r, LABS.hta.afirma)
  },
  hipo: {
    pre: r => dePre(r, LABS.hipo.preOps),
    pauta: r => { const P = LABS.hipo, t = elige(r, [22, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36]), k = pautaHipo(t);
      return {...deCats(r, P.pautas, k), a: [tpl(P.pautaTxt, t)], data: {t, k}}; },
    ecls: r => { const P = LABS.hipo, e = elige(r, ['parada', 'arritmia', 'hipot', 'estable', 'estable']), t = e === 'estable' ? elige(r, [28, 30, 31, 32, 33, 34]) : elige(r, [26, 28, 30, 32, 33]),
        ok = trasladoECLS({t, parada: e === 'parada', arritmiaV: e === 'arritmia', pas: e === 'hipot' ? 80 : 120});
      return {tipo: 'vf', ok, a: [tpl(P.eclsTxt, t, P.estados[e])], solA: [tpl(P.eclsTxt, t, P.estados[e]), VF(ok), ok ? P.eclsSol.si : P.eclsSol.no], clave: [], data: {t, e}}; },
    afirma: r => deAfirma(r, LABS.hipo.afirma)
  }
};

/* ── Simulacro con el formato de la guía: n preguntas de 4 opciones, todas distintas y repartidas entre los temas ── */
const PL_EXAMEN = () => Object.keys(PLANTILLAS).flatMap(l => PLANTILLAS[l].map(p => [l, p])).filter(([l, p]) => { const g = nuevoReto(l, p, 1); return g.tipo === 'om' && g.opc.length === 4; });
function generaExamen(seed, n = 40) {
  const r = prng(seed), pls = PL_EXAMEN(), labs = [...new Set(pls.map(x => x[0]))], vistos = new Set(), out = []; let i = 0, fallos = 0;
  while (out.length < n && fallos < 4000) {
    const l = labs[i % labs.length], mias = pls.filter(x => x[0] === l), [, p] = elige(r, mias), q = nuevoReto(l, p, Math.floor(r() * 4294967295)), k = l + p + JSON.stringify(q.a) + (q.a.length ? '' : JSON.stringify(q.opc[q.ok]));
    if (vistos.has(k)) { fallos++; if (fallos % 25 === 0) i++; continue; } vistos.add(k); out.push({lab: l, pl: p, seed: q.seed}); i++;
  }
  return mezcla(out, r);
}

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh3656-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh3656-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh3656)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento, examen'],
  ['eventos[].lab', 'texto', 'Laboratorio (svb, taqui, bradi, ica, hta, hipo)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (S1, T1, B1, I1, H1, P1)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['eventos[].nota', 'número', 'Nota del simulacro sobre 10 (solo en «examen»)'], ['eventos[].n', 'entero', 'Preguntas del simulacro'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, casoRCP, casoTaqui, casoBradi, casoICA, generaExamen, PL_EXAMEN, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
