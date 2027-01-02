"""Run with Playwright and Edge or another Chromium executable."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
url = Path(os.getenv("CHEMTABLES_PAGE",Path(__file__).resolve().parents[1]/'index.html')).resolve().as_uri()
with sync_playwright() as pw:
    pth=os.getenv('BROWSER_EXE',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
    browser=pw.chromium.launch(executable_path=pth if Path(pth).exists() else None)
    for w,h in [(1440,1000),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h))
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(3000)
        page.goto(url)
        assert not errors,errors
        assert page.inner_text('h1')=='ChemTables'
        assert page.locator('.home-card').count()==8
        assert not page.locator('#submit').is_visible()
        assert page.evaluate('document.body.scrollWidth<=innerWidth'), 'home overflow'
        page.locator('.home-card[data-group="1"]').click()
        assert page.inner_text('h1')=='Heat Transfer' and not page.locator('#submit').is_visible()
        page.locator('.brand').click()
        assert page.inner_text('h1')=='ChemTables' and page.locator('.home-card').count()==8
        page.locator('.quick-pill[data-id="steam"]').click()
        assert '101.418' in page.inner_text('body') and page.locator('#submit').is_visible()
        page.goto(url + '?t=steam')
        assert not errors,errors
        assert '101.418' in page.inner_text('body')
        if w<500: page.locator('#menu').click()
        page.locator('[data-group="1"]').click()
        assert page.inner_text('h1')=='Heat Transfer' and not page.locator('#submit').is_visible()
        page.locator('#subjectTools [data-id=ntu]').click()
        assert page.inner_text('h1')=='Heat Exchanger Effectiveness' and page.locator('#submit').is_visible()
        page.evaluate("selectTable('water')")
        page.locator('#value0').fill('25.5')
        page.locator('#submit').click()
        assert 'Linear interpolation' in page.inner_text('body')
        page.evaluate("selectTable('steam')")
        page.locator('#value0').fill('100.5')
        page.locator('#submit').click()
        assert 'Direct equation' in page.inner_text('body')
        page.get_by_role('button',name='Chart',exact=True).click()
        assert page.locator('#plot').is_visible()
        page.get_by_role('button',name='Search tables').click()
        page.locator('#query').fill('viscosity')
        page.locator('#options button').first.click()
        assert 'Liquid Viscosity' in page.inner_text('h1')
        page.get_by_role('button',name='Chart',exact=True).click()
        assert 'Ethanol' in page.inner_text('body')
        assert not errors,errors
        page.locator('#save').click()
        page.locator('#saved').click()
        assert 'Liquid Viscosity' in page.inner_text('dialog')
        page.locator('#close').click()
        page.locator('#history').click()
        page.locator('dialog .item').first.click()
        assert page.locator('#value0').input_value() == '100.5'
        page.locator('#value0').fill('500')
        page.locator('#submit').click()
        assert 'Extrapolation' in page.inner_text('#error')
        assert not page.locator('.phase').count()
        page.locator('#reset').click()
        page.locator('#unit0').select_option('°F')
        assert page.locator('#value0').input_value() == '212'
        page.locator('#by').select_option('P')
        assert '99.9743' in page.inner_text('#output')
        page.locator('#unit0').select_option('atm')
        assert page.locator('#value0').input_value() == '1'
        page.locator('[data-tab=grid]').click()
        assert page.locator('tr.used').count()==1
        page.locator('tr.used').click()
        assert page.locator('.phase').is_visible()
        with page.expect_download() as downloaded:
            page.locator('#export').click()
        assert 'Steam' in downloaded.value.path().read_text(encoding="utf-8")
        page.locator('#theme').click()
        assert page.locator('html').get_attribute('class')=='dark'
        page.locator('#theme').click()
        if w<500:
            page.locator('#menu').click()
        page.locator('[data-id=super]').click()
        page.locator('#value0').fill('۳۱۲٫۵')
        page.locator('#value1').fill('502.5')
        page.locator('#submit').click()
        assert 'Direct equation' in page.inner_text('#output')
        page.locator('#inverse').click()
        page.locator('#known').select_option('h')
        page.locator('#target').fill('3090.363488')
        page.locator('#solve button').click()
        assert '312.5' in page.inner_text('#solutions')
        page.locator('#solutions button').first.click()
        page.locator('#search').click()
        page.locator('#query').fill('methane compressibility')
        page.locator('#options button').first.click()
        page.wait_for_function("() => current && current.id === 'methaneZ'")
        page.locator('#value0').fill('102.5')
        page.locator('#value1').fill('5250')
        page.locator('#submit').click()
        assert 'Bilinear interpolation' in page.inner_text('#output')
        page.locator('summary').click()
        assert page.locator('tr.used').count()==4
        page.locator('#search').click()
        page.locator('#query').fill('critical properties')
        page.locator('#options button').first.click()
        page.locator('#value0').select_option(label='Water')
        assert '647.096' in page.inner_text('#output')
        page.locator('#search').click()
        page.locator('#query').fill('lee')
        page.locator('#options button').first.click()
        page.locator('#auxValue').fill('0')
        assert '0.910342' in page.inner_text('#auxOutput')
        assert page.locator('#inverse').bounding_box()['x']+page.locator('#inverse').bounding_box()['width']<=page.locator('#reset').bounding_box()['x']
        # Exercise every built-in grid through its data, chart and results views (including lazy chunks).
        page.evaluate("""async () => {
          for(const t of Object.values(tables)) {
            for(const pressure of isSat(t.id)?[false,true]:[false]){
              await selectTable(t.id,null,pressure)
              if(!document.querySelector('.badge')) throw Error(t.id+' results')
              if(document.body.scrollWidth>innerWidth) throw Error(t.id+' overflow')
              if(grid.categories){
                if(!document.querySelector('#value0.picker'))throw Error(t.id+' missing selector')
                document.querySelector('[data-tab=grid]').click()
                if(!document.querySelector('tr.used')) throw Error(t.id+' source rows')
                continue
              }
              document.querySelector('[data-tab=chart]').click()
              if(!document.querySelector('#plot polyline')) throw Error(t.id+' plot')
              if(document.body.scrollWidth>innerWidth) throw Error(t.id+' chart overflow')
              if(document.querySelector('#horizontal')) {
                document.querySelector('#horizontal').selectedIndex=1
                document.querySelector('#horizontal').dispatchEvent(new Event('change'))
              }
              document.querySelector('[data-tab=grid]').click()
              if(!document.querySelector('tr.used')) throw Error(t.id+' source rows')
            }
          }
        }""")
        page.evaluate("selectTable('waterSteam', null, false, 'chart')")
        assert page.locator('#plot polyline').count()==2, 'steam curve must break at boiling'
        assert not errors,errors
        if w<500:
            page.locator('#menu').click()
        page.locator('#import').click()
        page.locator('#dimensions').select_option('2')
        page.locator('#dataText').fill('T [°C],P [bar],h [kJ/kg]\n10,1,1\n10,2,2\n20,1,4\n20,2,9')
        page.locator('#loadData').click()
        page.locator('#value0').fill('15')
        page.locator('#value1').fill('1.5')
        page.locator('#submit').click()
        assert 'Bilinear interpolation' in page.inner_text('#output')
        assert page.locator('#output .num').first.inner_text()=='4'
        page.locator('[data-tab=chart]').click()
        assert page.locator('#plot').is_visible()
        assert not errors,errors
        print('Passed at',w)
        page.close()
    browser.close()
