"""Smoke tests. All browser requests are served from the local checkout."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def serve(route):
    name = route.request.url.split('?')[0].split('/')[-1]
    if name not in ('index.html', 'debug.html'):
        return route.abort()
    route.fulfill(content_type='text/html', body=(root / name).read_bytes())


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page(viewport={'width': 960, 'height': 600})
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.route('http://game.test/**', serve)
    # Step the game explicitly for reproducible input and collision tests.
    p.add_init_script('window.requestAnimationFrame = () => 0')
    run = p.evaluate
    p.goto('http://game.test/index.html')
    assert run('state') == 'menu'
    run("muted=true;start();draw()")
    assert run('pack.length') == 1
    assert run('weather(7).rain && weather(12).apocalypse && !weather(12).rain')
    run("day=12;start();draw();time=24.99;update(.02);podium(1)")
    assert run("state==='ending' && finished && !plus")
    run("$('#go').click();$('#go').click()")
    assert run("plus && day===1 && state==='shop'")
    original = run('localStorage.winstonGarden')
    p.goto('http://game.test/debug.html')
    assert run('state') == 'config'
    run("""muted=true;$('#mode').value=1;$('#mode').onchange()
    $('#stage').value=7;$('#maxed').click();$('#go').click()""")
    assert run('[day,pack.length,levels]') == [7, 2, [7, 7, 5, 5, 4]]
    replay = '()=>{for(let i=0;i<80;i++)update(1/60);draw();return [rngState,cats,pack]}'
    first = run(replay)
    p.keyboard.press('r')
    assert first == run(replay)
    run("""lost=2;freeze=cool=0;piles=[{...pos(guest.x,guest.y),ready:0}]
    update(.01);cinema(1.7)""")
    assert run("state==='drama' && culprit===guest")
    p.keyboard.press('Space')
    assert run("state==='run' && freeze===2 && lost===2")
    for count in (2, 3):
        run(f"day=12;start();time=24.99;draw();found={count};update(.02)")
        assert run("finished") == (count == 3)
    run("$('#go').click();podium(1)")
    assert run('epilogue')
    assert original == run('localStorage.winstonGarden')
    assert not errors, errors
    browser.close()
    print('OK')
