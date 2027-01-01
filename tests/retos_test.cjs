/* Pruebas de los retos, del simulacro y del panel:  node tests/retos_test.cjs */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error, console});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, CURSO, REFS, PLANTILLAS, TEMA_PL, nuevoReto, corrige, generaExamen, PL_EXAMEN, notaExamen, erroresRCP, taquicardia, bradicardia, perfilIC, OBJ_HTA, pautaHipo, trasladoECLS, suma, prng, validaLabs, agrega, prePost, ESQUEMA};', ctx);
const X = ctx.X; let fallos = 0; const ok = (c, m) => { if (!c) fallos++; console.log(c ? '✓' : '✕', m); };
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ') : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const labs = Object.keys(X.PLANTILLAS), temas = new Set(X.TEMAS.map(t => t.id)), P = [], N = 300; let total = 0;
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), 'seis laboratorios, uno por misión');
for (const lab of labs) {
  ok(JSON.stringify(Object.keys(X.LABS[lab].retos).sort()) === JSON.stringify(['pre', ...X.PLANTILLAS[lab]].sort()), lab + ': cada plantilla tiene textos y viceversa');
  for (const pl of ['pre', ...X.PLANTILLAS[lab]]) for (let s = 1; s <= N; s++) {
    total++; const r = X.nuevoReto(lab, pl, s * 7919), T = X.LABS[lab].retos[pl], q = m => P.push(`${lab}.${pl}#${s} ${m}`);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) q('no determinista');
    if (!temas.has(r.tema) || !X.MISIONES.find(m => m.id === lab).temas.includes(r.tema)) q('tema ' + r.tema);
    for (const l of ['es', 'en', 'pt']) for (const tx of [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))]) if (!tx || /\{\d\}|undefined|NaN|\[object/.test(tx)) q(l + ' hueco: ' + tx);
    if (r.tipo === 'om') { if (new Set(r.opc.map(o => rt(o, 'es'))).size !== r.opc.length) q('opciones repetidas'); if (r.opc.length < 3) q('pocas opciones'); if (!X.corrige(r, r.ok).ok) q('correcta no pasa'); r.opc.forEach((_o, i) => { if (i !== r.ok && X.corrige(r, i).ok) q('mala pasa'); }); }
    else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) q('vf'); }
    else if (!isFinite(r.ok) || !X.corrige(r, String(r.ok).replace('.', ',')).ok || X.corrige(r, r.ok * 1.2 + 3).ok) q('num ' + r.ok);
  }
}
ok(!P.length, `${total} retos generados: deterministas, sin huecos en 3 idiomas, la correcta pasa y las demás no`); P.slice(0, 12).forEach(x => console.log('   ', x));
/* la posición de la correcta no delata la respuesta */
const pos = [0, 0, 0, 0]; for (let s = 1; s < 800; s++) pos[X.nuevoReto('bradi', 'decision', s * 31).ok]++; ok(Math.min(...pos) > 140, 'la correcta se reparte entre las cuatro posiciones: ' + pos);
/* reglas de dominio frente a los retos generados */
const cnt = (lab, pl, f, n = 2000) => { const k = {}; let mal = 0; for (let s = 1; s < n; s++) { const d = X.nuevoReto(lab, pl, s).data, r = f(d); if (r === false) mal++; else k[r] = (k[r] || 0) + 1; } return [mal, k]; };
let [m1, k1] = cnt('svb', 'error', d => X.erroresRCP(d).length === 1 && X.erroresRCP(d)[0] === d.k && d.k); ok(!m1 && Object.keys(k1).length === 5 && Object.values(k1).every(n => n > 250), 'RCP: un solo fallo por caso, los cinco ' + JSON.stringify(k1));
let [m2, k2] = cnt('taqui', 'decision', d => X.taquicardia({adversos: d.adversos.length > 0, ancho: d.qrs >= 120, regular: d.regular}) === d.k && d.k); ok(!m2 && Object.keys(k2).length === 5 && Object.values(k2).every(n => n > 250), 'taquicardia: las cinco conductas ' + JSON.stringify(k2));
let [m3, k3] = cnt('bradi', 'decision', d => X.bradicardia({adversos: d.adversos.length > 0, riesgo: d.riesgo.length > 0}) === d.k && d.k); ok(!m3 && Object.keys(k3).length === 4 && Object.values(k3).every(n => n > 300), 'bradicardia: las cuatro conductas ' + JSON.stringify(k3));
let [m4, k4] = cnt('ica', 'perfil', d => X.perfilIC(d.cong.length > 0, d.perf.length > 0) === d.k && d.k); ok(!m4 && Object.keys(k4).length === 4 && Object.values(k4).every(n => n > 300), 'insuficiencia cardiaca: los cuatro perfiles ' + JSON.stringify(k4));
let [m5, k5] = cnt('hta', 'objetivo', d => X.OBJ_HTA[d.sit] === d.k && d.k); ok(!m5 && Object.keys(k5).length === 8, 'hipertensión: los ocho objetivos ' + JSON.stringify(k5));
let [m6, k6] = cnt('hipo', 'pauta', d => X.pautaHipo(d.t) === d.k && d.k); ok(!m6 && Object.keys(k6).length === 3, 'hipotermia: las tres pautas ' + JSON.stringify(k6));
let [m7, k7] = cnt('hipo', 'ecls', d => String(d.e)); ok(Object.keys(k7).length === 4, 'hipotermia: los cuatro estados para el traslado ' + JSON.stringify(k7));
/* examen */
let malEx = 0; for (let s = 1; s <= 40; s++) { const e = X.generaExamen(s * 101, 30), q = e.map(x => X.nuevoReto(x.lab, x.pl, x.seed)), k = new Set(q.map(x => x.lab + x.pl + JSON.stringify(x.a) + (x.a.length ? '' : rt(x.opc[x.ok], 'es')))); if (e.length !== 30 || k.size !== 30 || q.some(x => x.opc.length !== 4) || new Set(q.map(x => x.lab)).size !== 6) malEx++; }
ok(!malEx, '40 simulacros: 30 preguntas distintas, de 4 opciones y de los 6 laboratorios'); 
ok(X.notaExamen(Array(30).fill(true)).nota === 10 && Math.abs(X.notaExamen([...Array(15).fill(true), ...Array(15).fill(false)], X.CURSO.examen.penal).nota - 5) < 1e-9 && X.notaExamen(Array(30).fill(false)).nota === 0, 'nota sin restar por fallo');
/* panel */
ok(X.validaLabs(JSON.parse(JSON.stringify(X.LABS))).length === 0, 'labs.json original válido'); const roto = JSON.parse(JSON.stringify(X.LABS)); roto.ica.retos.pp.enun.en = 'x'; ok(X.validaLabs(roto).length > 0, 'labs.json sin huecos se rechaza');
const reg = {esquema: X.ESQUEMA, pid: 'a', eventos: [{v: 'respuesta', lab: 'svb', pl: 'pre', ok: true}], resumen: {pre: 50, post: 80, g: 0.6, dominio: {S1: 0.5}}}; const A = X.agrega([reg, reg, {x: 1}]); ok(A.n === 2 && A.descartados === 1 && A.post === 80, 'agregación de registros');
ok(X.RA.length === 4 && X.TEMAS.every(t => t.ra.every(x => X.RA.some(r => r.id === x))), 'temas enlazados a los RA de la guía');
console.log(fallos ? fallos + ' FALLOS' : 'Todo correcto'); process.exit(fallos ? 1 : 0);
