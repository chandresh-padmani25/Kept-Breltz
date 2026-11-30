"""Headless smoke test of the whole lifecycle: returns problem, new problem wizard, data ingestion, metrics, settings. Fails on any JS error."""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent;CHROME='/opt/pw-browsers/chromium-1228/chrome-linux64/chrome';SHOTS=ROOT/'tools'/'shots'
async def main():
  SHOTS.mkdir(exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(**({'executable_path':CHROME} if pathlib.Path(CHROME).exists() else {}))
    pg=await b.new_page(viewport={'width':1440,'height':900});pg.set_default_timeout(4000);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    async def shot(n,t=1200):await pg.wait_for_timeout(t);await pg.screenshot(path=str(SHOTS/f'{n}.png'))
    async def st(n,c):
      try:await c
      except Exception as e:errs.append(f'{n}: {str(e).splitlines()[0]}')
    await pg.goto((ROOT/'index.html').as_uri());await shot('00_tour')
    for i in range(3):await st('tour',pg.click('#mFoot button:has-text("Continue")'))
    await shot('01_tour4',500);await st('tourgo',pg.click('#mFoot .btn.pri'))
    await pg.evaluate("ACT.nav('home')");await shot('02_home')
    # returns fix flow
    await pg.evaluate("ACT.openIssue('D1')");await st('sa',pg.click('#nextbar button'));await st('t',pg.click('#nextbar button'));await st('l',pg.click('#mFoot .btn.pri'))
    await st('sr',pg.click('#nextbar button'));await pg.wait_for_timeout(2200);await st('ro',pg.click('#nextbar button:has-text("Roll it out")'))
    await pg.evaluate("ACT.nav('progress')");await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");await shot('03_returns_progress')
    # switcher
    await pg.evaluate("window.scrollTo(0,0)");await st('sw',pg.click('#switcher'));await shot('04_switcher',600);await pg.keyboard.press('Escape');await st('sw2',pg.click('#switcher'))
    # programs page
    await pg.evaluate("ACT.nav('programs')");await shot('05_problems')
    # new problem wizard
    await st('np',pg.click('.pcard.new'));await shot('06_np_tpl',600)
    await st('tpl',pg.click('[data-act="npTpl|rto"]'));await st('c1',pg.click('#mFoot .btn.pri'));await shot('07_np_problem',600)
    await st('c2',pg.click('#mFoot .btn.pri'));await shot('08_np_goal',600)
    await st('c3',pg.click('#mFoot .btn.pri'));await shot('09_np_data',600)
    await st('c4',pg.click('#mFoot .btn.pri'));await shot('10_np_review',600)
    await st('cr',pg.click('#mFoot .btn.pri'));await shot('11_np_done',900);await st('cl',pg.click('#mFoot .btn.pri'))
    await shot('12_gen_home')
    # connect the missing source via next step
    await st('conn',pg.click('.focus .btn.pri'));await shot('13_wz_connect',600)
    await st('test',pg.click('#wzTestB'));await pg.wait_for_timeout(1500);await st('n1',pg.click('#mFoot .btn.pri'));await shot('14_wz_check',600)
    await st('n2',pg.click('#mFoot .btn.pri'));await st('fin',pg.click('#mFoot .btn.pri'));await shot('15_wz_done',800);await st('cl2',pg.click('#mFoot .btn'))
    await shot('16_gen_home2')
    # generic cause flow
    await pg.evaluate("ACT.nav('fixes')");await shot('17_gen_causes')
    await st('open',pg.click('.row >> nth=0'))
    await st('ev',pg.click('#nextbar button'));await pg.fill('#e_t','Tier-3 pin codes refuse 28% of COD orders vs 13% in metros');await st('evs',pg.click('#mFoot .btn.pri'))
    await st('af',pg.click('#nextbar button'));await pg.fill('#a_t','WhatsApp confirmation before shipping COD orders');await st('afs',pg.click('#mFoot .btn.pri'))
    await st('sa2',pg.click('#nextbar button'));await st('tst',pg.click('#nextbar button'));await st('ln',pg.click('#mFoot .btn.pri'))
    await st('res',pg.click('#nextbar button'));await pg.fill('#r_t','12.5');await st('rs',pg.click('#mFoot .btn.pri'))
    await pg.evaluate("document.getElementById('s4').scrollIntoView()");await shot('18_gen_proof')
    await st('ad',pg.click('#nextbar button:has-text("Roll it out")'));await pg.evaluate("ACT.nav('progress')");await shot('19_gen_progress')
    await pg.evaluate("ACT.nav('teams')");await shot('19b_gen_tasks',500)
    # data hub + upload example
    await pg.evaluate("ACT.nav('data')");await shot('20_data')
    await st('add',pg.click('text=Add data'));await shot('21_wz_choose',600)
    await st('csv',pg.click('[data-act="wzPick|csv"]'));await shot('22_wz_upload',600)
    await st('ex',pg.click('[data-act="wzEx|returns"]'));await shot('23_wz_preview',600)
    await st('n',pg.click('#mFoot .btn.pri'));await shot('24_wz_map',600)
    await st('n',pg.click('#mFoot .btn.pri'));await shot('25_wz_quality',900)
    await st('bad',pg.click('[data-act="wzBadDl"]'))
    await st('n',pg.click('#mFoot .btn.pri'));await st('f',pg.click('#mFoot .btn.pri'));await st('g',pg.click('#mFoot .btn.pri'))
    await shot('26_data_after')
    # freshdesk example
    await st('add2',pg.click('text=Add data'));await st('csv2',pg.click('[data-act="wzPick|csv"]'));await st('ex2',pg.click('[data-act="wzEx|messages"]'));await st('n',pg.click('#mFoot .btn.pri'))
    print('messages map:',await pg.evaluate("JSON.stringify({ds:WZ.ds,map:WZ.map,h:WZ.file.headers})"))
    await st('n',pg.click('#mFoot .btn.pri'));await shot('27_wz_msgq',800);await st('n',pg.click('#mFoot .btn.pri'));await st('f',pg.click('#mFoot .btn.pri'));await st('cl',pg.click('#mFoot .btn'))
    await st('panel',pg.click('.stile >> nth=0'));await shot('28_src_panel');await st('sync',pg.click('#syncb'));await pg.wait_for_timeout(1600)
    await pg.evaluate("ACT.dtab('model')");await shot('29_model',1600);await pg.evaluate("ACT.dtab('health')");await shot('30_health')
    # metrics
    await pg.evaluate("ACT.nav('metrics')");await shot('31_metrics');await pg.evaluate('ACT.newMetric()')
    await pg.evaluate("ACT.nm('sku','VOY')");await pg.fill('#nm_n','Voyager return rate');await shot('32_nm',700);await st('nms',pg.click('#mFoot .btn.pri'))
    await pg.evaluate("ACT.nav('library')");await shot('33_library')
    await pg.evaluate("ACT.nav('settings')");await shot('34_settings');await pg.evaluate("ACT.stab('costs')");await pg.fill('#cs_fwd','95');await st('sc',pg.click('text=Save & recalculate'));await shot('35_costs')
    await pg.evaluate("ACT.stab('backup')");await st('exp',pg.click('text=Export workspace'))
    await pg.evaluate("ACT.useProg('returns')");
    for pgk,t in [('home',''),('fixes',''),('insights','reasons'),('insights','ads'),('insights','listings'),('teams','care'),('teams','stock'),('teams','tasks'),('progress','')]:await pg.evaluate(f"ACT.nav('{pgk}','{t}')")
    await pg.evaluate("ACT.summary()");await pg.keyboard.press('Escape')
    await pg.reload();await pg.wait_for_timeout(700);print('persist programs:',await pg.evaluate("S.programs.length"),'datasets:',await pg.evaluate("S.datasets.length"),'metrics:',await pg.evaluate("S.metrics.length"))
    await pg.set_viewport_size({'width':390,'height':844});await pg.evaluate("ACT.nav('programs')");await shot('36_m_problems');await st('bg',pg.click('.burger'));await shot('37_m_nav',700)
    await pg.evaluate("ACT.nav('data')");await shot('38_m_data')
    await b.close();print('ERRORS:',errs or 'none');sys.exit(1 if errs else 0)
asyncio.run(main())
