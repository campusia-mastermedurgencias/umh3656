/* Pruebas del núcleo contra valores conocidos:  node tests/nucleo_test.cjs */
const N = require('../src/nucleo.js'); let f = 0; const ok = (c, m) => { if (!c) f++; console.log(c ? '✓' : '✕', m); };
/* RCP básica */
const E = o => N.erroresRCP({fr: 110, prof: 5.5, ccf: 85, ...o}).join();
ok(Math.abs(N.ccf(100, 120) - 83.333) < 1e-3 && E({}) === '' && E({fr: 99}) === 'lenta' && E({fr: 121}) === 'rapida' && E({fr: 100, prof: 5, ccf: 80}) === '' && E({prof: 4.9}) === 'superficial' && E({prof: 6.1}) === 'profunda' && E({ccf: 79}) === 'pausas' && E({fr: 90, ccf: 60}) === 'lenta,pausas', 'calidad de la RCP: 100-120/min, 5-6 cm, fracción ≥ 80 %');
/* taquicardia */
const T = o => N.taquicardia({adversos: false, ancho: false, regular: true, ...o});
ok(T({}) === 'vagal' && T({regular: false}) === 'frecuencia' && T({ancho: true}) === 'tv' && T({ancho: true, regular: false}) === 'experto' && T({adversos: true, ancho: true}) === 'cardioversion' && N.qrsMs(3) === 120, 'algoritmo de taquicardia ERC 2021');
/* bradicardia */
const B = o => N.bradicardia({adversos: false, riesgo: false, ...o});
ok(B({}) === 'observar' && B({riesgo: true}) === 'experto' && B({adversos: true}) === 'atropina' && B({adversos: true, riesgo: true}) === 'atropinaExperto' && N.fcCuadros(5) === 60 && N.fcCuadros(7.5) === 40, 'algoritmo de bradicardia ERC 2021 y 300 ÷ cuadros');
/* insuficiencia cardiaca */
ok(N.perfilIC(true, false) === 'calienteHumedo' && N.perfilIC(true, true) === 'frioHumedo' && N.perfilIC(false, true) === 'frioSeco' && N.perfilIC(false, false) === 'calienteSeco' && Math.abs(N.ppProp(100, 80) - 20) < 1e-9, 'perfiles de Nohria y presión de pulso proporcional');
/* hipertensión */
ok(Math.abs(N.pam(120, 80) - 93.333) < 1e-3 && Math.abs(N.pamObjetivo(210, 120, 25) - 112.5) < 1e-9 && N.OBJ_HTA.diseccion === 'pas120' && N.OBJ_HTA.ictus === 'pam15' && N.OBJ_HTA.urgencia === 'oral', 'PAM y objetivos de van den Born 2019');
/* hipotermia */
ok(N.pautaHipo(29.9) === 'adrNo' && N.pautaHipo(30) === 'adrDoble' && N.pautaHipo(34.9) === 'adrDoble' && N.pautaHipo(35) === 'estandar', 'parada hipotérmica: < 30, 30-35 y ≥ 35 °C');
ok(N.trasladoECLS({t: 33, parada: true}) && N.trasladoECLS({t: 29, pas: 120}) && N.trasladoECLS({t: 32, arritmiaV: true}) && N.trasladoECLS({t: 32, pas: 85}) && !N.trasladoECLS({t: 32, pas: 120}) && !N.trasladoECLS({t: 36, parada: true}), 'traslado a centro con ECLS (ERC 2021)');
/* comunes */
ok(Math.abs(N.notaExamen([true, true, false, null], 0).nota - 10 * 2 / 4) < 1e-9, 'nota del simulacro: +1, sin restar por fallo, 0 en blanco');
const ev = N.bkt(0.2, true, 0.25); ok(ev > 0.2 && N.bkt(0.2, false, 0.25) < ev && N.conOlvido(0.9, 14) < 0.9, 'dominio: sube al acertar y baja con el tiempo');
const fi = N.filtraChivatazo('Piensa en la fórmula. La respuesta es 30 mL. ¿Qué harías tú?', [], [30]); ok(fi.quitadas === 1 && !/30/.test(fi.texto), 'el filtro quita la frase que revela la respuesta');
console.log(f ? f + ' FALLOS' : 'Todo correcto'); process.exit(f ? 1 : 0);
