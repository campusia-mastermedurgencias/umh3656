"""Prueba de la interfaz de umh3656 con Chromium e IA simulada:  AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); LABS = ['svb', 'taqui', 'bradi', 'ica', 'hta', 'hipo']; ok = True
def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, x if not c else '')
FUGA = ''
EXPL = {'svb': 'Se comprime a 100-120 por minuto y 5-6 cm de profundidad, con una fracción de compresión del 80 % o más; hay que minimizar las pausas.', 'taqui': 'Si hay shock, síncope, isquemia o insuficiencia cardiaca se hace cardioversión sincronizada; un QRS de 0,12 s o más es ancho; estrecho y regular, maniobras vagales y adenosina.', 'bradi': 'La frecuencia es 300 entre los cuadros grandes; con signos adversos, atropina; con Mobitz II, bloqueo completo, pausa o asistolia, marcapasos y ayuda experta.', 'ica': 'Húmedo es congestión con ortopnea y crepitantes, frío es hipoperfusión con extremidades frías; húmedo y caliente, diuréticos y vasodilatadores; húmedo y frío, inotrópicos.', 'hta': 'Lo que cuenta es el daño de órgano; casi siempre se baja la PAM un 25 %; en la disección, PAS por debajo de 120; sin daño agudo, se baja en días por vía oral.', 'hipo': 'Por debajo de 30 grados, tres descargas y sin adrenalina; entre 30 y 35, intervalo doble; con parada o arritmia o PAS menor de 90, ECLS por el riesgo.'}
async def reply(prov, system, user, info): return ('t', 'Piensa en qué protege cada elemento del diseño. ' + FUGA + ' ¿Qué harías primero?')
async def axe(p, donde):
    await p.wait_for_timeout(600)                                         # fin de la transición de entrada
    if not AXE.exists(): return print('  (sin axe-core: accesibilidad no comprobada)')
    if not await p.evaluate("typeof axe!=='undefined'"): await p.evaluate(AXE.read_text())
    v = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' | ')))")
    check('accesibilidad AA: ' + donde, not v, '\n     ' + '\n     '.join(v))
async def main():
    global FUGA
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; cap = lambda n: h.shot(str(CAP/(n + '.png'))) if CAP else asyncio.sleep(0)
        if CAP: CAP.mkdir(parents=True, exist_ok=True)
        check('CSP bloquea otros orígenes', await h.csp_bloquea()); check('español por defecto', await p.evaluate('LANG') == 'es'); check('no faltan traducciones', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        check('ocho autores, dos con ORCID enlazado', await p.locator('.fa-autor').count() == 8 and await p.locator('.fa-autor a.fa-orcid').count() == 2); await cap('inicio'); await axe(p, 'inicio')
        await h.ctx.set_offline(True)                                   # todo lo que sigue, sin red
        for i, l in enumerate(LABS):
            await p.evaluate(f"go(hubDe('{l}'))"); check(f'{l}: simulador bloqueado hasta predecir', await p.locator(f'#sim-{l} .fa-velo').count() == 1)
            await p.locator(f'#reto-{l} [data-r]').first.click(); await p.click(f'#reto-{l} [data-conf="2"]'); await p.click(f'#reto-{l} [data-act=predice]')
            S = f'#sim-{l} '
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            if l == 'svb':
                tx = await p.inner_text('#vOut'); check('110/min, 5,5 cm, 15 s de pausa → 87,5 %, calidad', '87,5 %' in tx and 'Compresiones de calidad' in tx, tx)
                await setv('pausa', 30); check('30 s de pausa → demasiadas pausas', 'Demasiadas pausas' in await p.inner_text('#vOut'))
                await setv('fr', 90); check('90/min → demasiado lenta', 'demasiado lenta' in await p.inner_text('#vOut'))
                await setv('prof', 4); check('4 cm → poco profundas', 'poco profundas' in await p.inner_text('#vOut'))
            elif l == 'taqui':
                check('estrecho y regular → vagales', 'Maniobras vagales' in await p.inner_text('#tOut'))
                await p.click(S + '[data-k=reg][data-v="0"]'); check('estrecho irregular → frecuencia', 'control de la frecuencia' in await p.inner_text('#tOut'))
                await setv('qrs', 140); check('ancho irregular → experto', 'ayuda experta' in await p.inner_text('#tOut'))
                await p.click(S + '[data-k=reg][data-v="1"]'); check('ancho regular → taquicardia ventricular', 'taquicardia ventricular' in await p.inner_text('#tOut'))
                await p.check(S + '[data-c=adv][data-ck=shock]'); check('shock → cardioversión', 'Cardioversión' in await p.inner_text('#tOut'))
            elif l == 'bradi':
                check('7 cuadros → 43 lpm', '43 lpm' in await p.inner_text('#fOut'), await p.inner_text('#fOut'))
                check('sin nada → observar', 'Observar' in await p.inner_text('#bOut'))
                await p.check(S + '[data-c=rg][data-ck=mobitz]'); check('Mobitz II → marcapasos', 'preparar marcapasos' in await p.inner_text('#bOut'))
                await p.check(S + '[data-c=adv][data-ck=shock]'); check('Mobitz II y shock → atropina y marcapasos', 'Atropina y' in await p.inner_text('#bOut'))
                await p.uncheck(S + '[data-c=rg][data-ck=mobitz]'); check('solo shock → atropina', 'Atropina intravenosa' in await p.inner_text('#bOut'))
            elif l == 'ica':
                fin = lambda: p.inner_text('#iOut .fa-via-fin')
                check('sin signos → caliente y seco', 'Caliente y seco' in await fin())
                await p.check(S + '[data-c=cong][data-ck=ortopnea]'); check('ortopnea → caliente y húmedo', 'Caliente y húmedo' in await fin())
                await p.check(S + '[data-c=perf][data-ck=frias]'); check('y extremidades frías → frío y húmedo', 'Frío y húmedo' in await fin())
                check('120/80 → 33,3 %, no bajo', '33,3 %' in await p.inner_text('#pOut') and '25 % o más' in await p.inner_text('#pOut'))
                await setv('pad', 95); check('120/95 → menos del 25 %', 'Menos del 25' in await p.inner_text('#pOut'))
            elif l == 'hta':
                tx = await p.inner_text('#hOut'); check('230/130 → PAM 163, objetivo 123', '163 mmHg' in tx and '123 mmHg' in tx and 'de inmediato' in tx, tx)
                await p.select_option('#htaSit', 'diseccion'); check('disección → PAS < 120', 'por debajo de 120' in await p.inner_text('#hOut'))
                await p.select_option('#htaSit', 'urgencia'); check('sin daño agudo → vía oral', 'vía oral' in await p.inner_text('#hOut'))
            elif l == 'hipo':
                tx = await p.inner_text('#pOut'); check('28 °C en parada → 3 descargas y ECLS', 'Hasta 3 descargas' in tx and 'Traslado directo' in tx, tx)
                await setv('t', 32); check('32 °C → intervalo doble', 'intervalo doble' in await p.inner_text('#pOut'))
                await p.click(S + '[data-k=par][data-v="0"]'); check('32 °C con pulso y PAS 110 → recalentar', 'Recalentar' in await p.inner_text('#pOut'))
                await setv('pas', 85); check('PAS 85 → ECLS', 'Traslado directo' in await p.inner_text('#pOut'))
                await setv('t', 36); check('36 °C → sin hipotermia', 'Sin hipotermia' in await p.inner_text('#pOut'))
            await cap(f'lab{i+1}_{l}'); await axe(p, l + ' (simulador)')
            await p.click(f'#reto-{l} [data-act=comprobado]'); await p.fill(f'#expl-{l}', EXPL.get(l, 'Porque hay riesgo inmediato y cada minuto de tiempo cuenta, el sistema y los recursos deben ajustarse.')); await p.click(f'#reto-{l} [data-act=guardaExpl]')
            check(f'{l}: detecta conceptos', await p.locator(f'#exc-{l} .fa-chip.ok').count() >= 1); await p.click(f'#reto-{l} [data-act=aPractica]')
            for k in range(6):                                          # acierta seis retos
                tipo, sol = await p.evaluate(f"[lab('{l}').cur.reto.tipo, lab('{l}').cur.reto.ok]")
                if tipo == 'num': await p.fill(f'#num-{l}', str(sol).replace('.', ','))
                else: await p.click(f'#reto-{l} [data-r="{str(sol).lower()}"]')
                await p.click(f'#reto-{l} [data-act=responde]')
                if not await p.locator(f'#reto-{l} .fa-fb.ok').count(): check(f'{l}: reto {k} aceptado', False)
                if k < 5: await p.click(f'#reto-{l} [data-act=siguiente]')
            await axe(p, l + ' (práctica)')
        check('36 retos acertados y laboratorios completados', await p.evaluate('hechas().length') == 6)
        # examen
        await p.evaluate('go(HEX)'); await p.click('#exIni'); await cap('examen'); await axe(p, 'examen')
        for i in range(30):
            okk = await p.evaluate("preguntaEx(S.examen.qs[S.examen.resp.length]).ok")
            if i < 15: await p.click(f'[data-ex="{okk}"]'); await p.click('#exOk')
            elif i < 23: await p.click(f'[data-ex="{(okk+1)%4}"]'); await p.click('#exOk')
            else: await p.click('#exBl')
            if i == 10: await p.wait_for_timeout(500); await p.reload(); await p.wait_for_timeout(500); await p.evaluate('go(HEX)'); check('el examen continúa tras recargar', await p.evaluate('S.examen.resp.length') == 11)
        check('nota: 15 bien, 8 mal, 7 en blanco = 5 (sin restar)', ': 5 sobre 10' in await p.inner_text('#exNota'), await p.inner_text('#exNota')); await cap('nota'); await axe(p, 'nota')
        for n, i in (('ruta', 1), ('progreso', 2), ('profesorado', 'HPROF')): await p.evaluate(f'go({i})'); await cap(n); await axe(p, n)
        await h.ctx.set_offline(False)
        # tutor: la IA intenta revelar la respuesta
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test');localStorage.setItem(APP+'_prov','openai');const L0=lab('taqui');L0.cur={reto:nuevoReto('taqui','decision',77),motivo:'nueva',shown:Date.now(),pistas:0,resp:null,res:null};go(hubDe('taqui'))")
        FUGA = 'La respuesta es ' + await p.evaluate("okTxt(lab('taqui').cur.reto)") + '.'
        await p.fill('#tin-taqui', 'No sé, mi correo es ana@umh.es'); await p.click('#tutor-taqui [data-tut=envia]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.tutor.taqui&&S.tutor.taqui.msgs.length===2")
        tx = await p.inner_text('#tmsgs-taqui'); check('el código quita la frase que revela la respuesta', 'La respuesta es' not in tx and 'cada elemento del diseño' in tx, tx); check('el correo sale enmascarado', 'ana@umh.es' not in h.seen[-1]['user']); check('el tutor tiene prohibido orientar casos reales', 'paciente real' in h.seen[-1]['system'])
        # idiomas: todas las pantallas
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); mal = []
            for i in range(await p.evaluate('HPROF') + 1):
                await p.evaluate(f'go({i})'); tx = await p.evaluate("document.querySelector('.screen.on').innerText")
                if 'undefined' in tx or '[object' in tx or 'NaN' in tx or '∞' in tx: mal.append(i)
                if l == 'en' and any(w in tx for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige')): mal.append((i, [w for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige') if w in tx]))
            check(f'todas las pantallas en {l}', not mal, str(mal)); check(f'sin huecos de traducción ({l})', await h.faltan_traducciones() == [])
        cas = {}                                                        # casillas de los simuladores en cada idioma (regresión: rt(x, clave) las dejaba en español)
        for lg in ('es', 'en'):
            await h.idioma(lg); cas[lg] = []
            for l in LABS: await p.evaluate(f"go(hubDe('{l}'))"); cas[lg] += await p.evaluate(f"[...document.querySelectorAll('#sim-{l} .fa-chk')].map(e=>e.innerText.trim())")
        igual = [a for a, b in zip(cas['es'], cas['en']) if a == b and a not in ('Shock', 'Oliguria')];   # se escriben igual en inglés
        check(f"casillas de los simuladores traducidas ({len(cas['en'])})", len(cas['es']) == len(cas['en']) and not igual, str(igual))
        await h.idioma('en'); await p.evaluate("go(hubDe('hipo'))"); await cap('en_hipo'); await h.idioma('es')
        # móvil
        await p.set_viewport_size({'width': 375, 'height': 800}); mal = []
        for i in range(await p.evaluate('HPROF') + 1):
            await p.evaluate(f'go({i})'); w = await p.evaluate('document.documentElement.scrollWidth')
            if w > 376: mal.append((i, w))
            if i in (0, 3, 4, 7): await cap(f'movil_{i}')
        check('sin desborde en móvil (375 px)', not mal, str(mal))
        await p.evaluate("S.labs={};guarda();go(0)"); await p.click('#btnEjemplo'); await p.wait_for_timeout(500); check('ejemplo de demostración', await p.evaluate('MODO_DEMO'))
        check('sin errores de página', not h.errors, str(h.errors[:5]))
        cdp = await h.ctx.new_cdp_session(p); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await p.reload(); t = await p.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"); check(f'gama baja (CPU ×4): lista en {t/1000:.1f} s', t < 3000)
    print('TODO CORRECTO' if ok else 'HAY FALLOS'); sys.exit(0 if ok else 1)
asyncio.run(main())
