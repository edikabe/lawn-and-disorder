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
    p.goto('http://game.test/index.html?debug=1')
    assert p.locator('#debug').is_hidden()
    p.keyboard.press('F2')
    assert run('state') == 'menu'
    p.click('#play')
    assert p.input_value('#puppy') == 'Digby'
    p.fill('#puppy', '<img>')
    assert p.is_disabled('#go')
    p.keyboard.press('Escape')
    assert run("panel.hidden && !localStorage.winstonGarden")
    # Pause keeps the live simulation. Closing the shop leaves the campaign intact.
    run("muted=true;day=3;bank=36;best=19;save()")
    p.reload()
    run("muted=true;$('#play').click()")
    assert run("state==='shop' && day===3 && bank===36")
    run("$('#closeShop').click()")
    assert run("state==='menu' && !home.hidden && panel.hidden")
    run("""$('#play').click();document.querySelector('[data-i="0"]').click()""")
    p.keyboard.press('Escape')
    assert run("state==='menu' && levels[0]===1 && bank===30")
    run("$('#play').click();$('#go').click();update(.04);squeak();draw()")
    cursor = "getComputedStyle(document.querySelector('main > canvas')).cursor"
    assert run(cursor).startswith("url(")
    snapshot = run("JSON.stringify([w,pack,cats,time,cool,freeze,bank])")
    p.keyboard.press('Escape')
    assert run("state==='pause' && home.hidden")
    assert p.locator('#panel button').all_text_contents() == ['Menu principal', 'Reprendre']
    p.keyboard.press('Escape')
    assert run("state==='run'")
    p.keyboard.press('Escape')
    run("$('#menuButton').click();$('#newGame').click();$('#puppy').value='Tom';$('#cancel').click()")
    assert run("state==='menu' && suspended && dogName==='Digby' && !$('#play').hidden")
    run("$('#play').click()")
    assert run("state==='run' && !toy.hidden && home.hidden")
    assert run("JSON.stringify([w,pack,cats,time,cool,freeze,bank])")==snapshot
    run("$('#help').click();$('#menuButton').click();$('#newGame').click();$('#go').click()")
    assert run("state==='credits' && day===1 && !plus && !bank && !levels.some(Boolean) && best===19")
    run("$('#skip').click();$('#go').click()")
    assert run("state==='run' && time===0 && !freeze && !holes.length")
    p.reload()
    assert run("!canContinue() && best===19")
    assert run('rewardCalendar(()=>0)') == [2, 4, 6, 8, 10, 12]
    assert run('rewardCalendar(()=>0.99)') == [3, 6, 9, 12]
    calendar = run('save();rewardDays')
    p.reload()
    assert run('rewardDays') == calendar
    run("muted=true;$('#play').click()")
    p.fill('#puppy', '  Léon  ')
    p.press('#puppy', 'Enter')
    assert run("state==='credits' && !$('#skip').hidden")
    run("creditsStep(14);creditsStep(6);creditsStep(2);drawOpening(0);drawOpening(2.84);drawOpening(4)")
    assert run("state==='opening' && home.hidden && panel.textContent.includes('Léon')")
    run("$('#go').click();draw()")
    assert run("state==='run' && time===0 && !$('nav').hidden && panel.hidden")
    assert run('pack.length') == 1
    assert run('d.name') == 'Léon'
    # A dog facing away from Walter abandons its target, even on contact.
    run('''w.x=40;d.x=180;d.f=1;cats=[]
        piles=[{...pos(205,d.y),ready:0}];update(.01)
        d.x=205;squeak()''')
    assert run('d.f===-1 && !d.target && piles[0].forgotten')
    run('w.x=400;update(.05)')
    assert run('d.f===1')
    run('for(let i=0;i<45;i++)update(.05)')
    assert run('freeze===0 && holes.length===0 && piles.length===1 && !d.target')
    run('piles.push({...pos(110,d.y),ready:0});update(.02)')
    assert run('d.target.x===110 && d.x<205 && holes.length===0')
    run('w.x=205;w.y=d.y;update(.01)')
    assert run('earned===1 && piles.length===1 && !piles[0].forgotten')
    assert run('weather(7).rain && weather(12).apocalypse && !weather(12).rain')
    run("day=11;start();cats=[];time=24.99;update(.02)")
    assert run("state==='celebration' && $('#dayTitle').textContent==='Jour 11 fini !'")
    assert run("JSON.parse(localStorage.winstonGarden).day===12 && panel.hidden")
    assert not p.locator('#toy').is_visible()
    run('for(let i=1;i<=30;i++)frame(i*50)')
    assert run("state==='celebration'")
    run('for(let i=31;i<=37;i++)frame(i*50)')
    assert run("state==='shop' && day===12 && dayComplete.hidden")
    run("$('#go').click();draw();time=24.99;update(.02)")
    assert run("state==='celebration' && $('#dayTitle').textContent==='Jour 12 fini !'")
    p.keyboard.press('Enter')
    run('podium(1)')
    assert run("state==='ending' && finished && !plus")
    run("$('#go').click()")
    assert run("$('h2').textContent==='New Game+ · Double peine'")
    run("$('#go').click()")
    assert run("plus && day===1 && state==='shop'")
    assert run("$('h2').textContent==='New Game+ · Double peine'")
    p.reload()
    assert run("dogName==='Léon' && plus && canContinue()")
    original = run('localStorage.winstonGarden')
    p.goto('http://game.test/debug.html')
    assert run('state') == 'config'
    run("""muted=true;$('#mode').value=1;$('#mode').onchange()
    $('#stage').value=7;$('#maxed').click();$('#go').click()""")
    assert run('[day,pack.length,levels]') == [7, 2, [7, 7, 5, 5, 4, 3, 4, 3, 1, 4]]
    assert run("$('#effect').textContent.includes(rewardDays.join(', '))")
    assert run("Number.isFinite(spawnTime)===rewardDays.includes(day)")
    replay = '()=>{for(let i=0;i<80;i++)update(1/60);draw();return [rngState,cats,pack]}'
    first = run(replay)
    p.keyboard.press('r')
    assert first == run(replay)
    run('''levels=[0,0,0,0,0,0,0];cats=[];piles=[{...pos(80,230),ready:0},{...pos(390,110),ready:0}]
        update(.01)''')
    assert run('d.target && guest.target && d.target!==guest.target')
    run('squeak();for(let i=0;i<43;i++)update(.05)')
    assert run('piles.every(p=>p.forgotten) && !guest.target && !d.target && !holes.length')
    run("""holes.push({x:100,y:150,born:-2,direction:1},{x:280,y:200,born:-2,direction:1});freeze=cool=0;piles=[{...pos(guest.x,guest.y),ready:0}]
    update(.01);cinema(1.7)""")
    assert run("state==='drama' && culprit===guest")
    first_reaction = run("closeup.variant")
    p.keyboard.press('Space')
    assert run("state==='run' && freeze===2 && holes.length===2")
    run('for(let i=0;i<43;i++)update(.05)')
    assert run('state==="run" && !freeze && holes.length===2 && piles[0].forgotten')
    run('holes.length=0;piles=[{...pos(guest.x,guest.y),ready:0}];update(.01);draw()')
    assert run('holes.length===1 && digging(guest,time) && !digging(d,time)')
    for count in (2, 3):
        run(f"day=12;start();time=24.99;draw();found={count};update(.02)")
        assert run("finished") == (count == 3)
        assert run('state') == ('celebration' if count == 3 else 'shop')
    p.click('#nextScreen')
    run("$('#go').click();podium(1)")
    assert run('epilogue')
    # Test the sixth upgrade, including the last-chance scene at the new limit.
    run("""launch({day:2,seed:123,bank:100,plus:false,levels:[0,0,0,0,0,0,0],reward:'off'})
        shop();document.querySelector('[data-i="5"]').click()""")
    assert run('holeLimit()===4 && bank===86')
    run("""$('#go').click();cats=[];holes.push({x:100,y:150,born:-2,direction:1},{x:280,y:200,born:-2,direction:1});piles=[{...pos(d.x,d.y),ready:0}]
        update(.01)""")
    assert run("state==='run' && holes.length===3")
    run('piles=[{...pos(d.x,d.y),ready:0}];update(.01)')
    assert run("state==='run' && holes.length===3 && digging(d,time)")
    run('for(let i=0;i<16 && state==="run";i++)update(.05)')
    assert run("state==='drama' && holes.length===3")
    assert run("closeup.variant") != first_reaction
    # Stay in close-up through the gulp, then cut to the lawn only once.
    assert run("""() => {
        const original = c.fillText
        const frames = []
        let gulp = false
        c.fillText = function(text, ...args) {
            if (text === 'GLOUPS !') gulp = true
            original.call(this, text, ...args)
        }
        try {
            for (const step of [2.25, .45, .15, .15, .45]) {
                gulp = false
                movieStep(step)
                frames.push(gulp)
            }
        } finally { c.fillText = original }
        return frames
    }""") == [True, True, False, False, False]
    assert run('toy.hidden')
    assert run("state==='drama' && holes.length===4")
    run('movieStep(1)')
    assert run("holes.length===4 && state==='shop' && day===2")
    for kind in ['gold', 'steak', 'coffee', 'magnet', 'seeds', 'gem']:
        run("""kind=>{
          debugMenu();$('#reward').value=kind;$('#go').click()
          cats=cats.slice(0,1);cats[0].next=20;cats[0].move='normal'
          piles=[];time=2;update(.01);draw()
        }""", kind)
        assert run('rare.kind') == kind
        if kind == 'gold':
            assert run('d.target===rare && dist(rare,cats[0])===0')
            run('levels[3]=1;robot={...pos(70,120),charge:0,waypoint:pos(400,210)};update(.01)')
            assert run('rare && bank===100')
        if kind == 'seeds':
            assert run('holes.length===1 && !repair')
        if kind == 'magnet':
            run('piles=[pos(40,120),pos(420,180)]')
        run('w.x=rare.x;w.y=rare.y;update(.01)')
        assert run('!rare')
        if kind == 'gold':
            assert run('bank===110 && earned===1')
        if kind == 'magnet':
            assert run('bank===102 && piles.length===0')
        if kind == 'steak':
            assert run('freeze===5')
            run('squeak()')
            assert run('freeze===5')
        if kind == 'coffee':
            run('w.x=100;moveWalter(1,0,.1)')
            assert abs(run('w.x')-132.8)<.01
        if kind == 'seeds':
            assert run('holes.length===0 && repair.x===155')
            run('draw();launch(trial);time=2;updateReward();tearUpLawn(d,pos(d.x,d.y));w.x=rare.x;w.y=rare.y;updateReward();draw()')
            assert run('holes.length===1 && holes[0].born===2')
            run('end(true)')
            assert run("$('#dayResult').textContent.includes('1 trou')")
            p.keyboard.press('Space')
            assert run("document.querySelector('.summary').textContent.includes('1 trou')")
            run('launch(trial);time=2;updateReward();time=6;updateReward()')
            assert run('!repair && !rare && holes.length===1')
        if kind == 'gem':
            run('earned=3;bonus=4;bank+=7;end(true)')
            assert run("bank===114 && $('#dayResult').textContent.includes('+14 crottes')")
            p.keyboard.press('Enter')
            run('launch(trial);doublePay=true;earned=3;bank+=3;end(false)')
            assert run('bank===103')
    run("""launch({...trial,reward:'gold'});time=2;updateReward();time=6;updateReward()""")
    assert run('!rare && !piles.some(p=>p.kind==="gold")')
    # Every deposit must coincide with the cat, including both halves of a double.
    run("""window.prouts=0
        const originalStart=AudioBufferSourceNode.prototype.start
        AudioBufferSourceNode.prototype.start=function(...args){
          window.prouts++
          return originalStart.apply(this,args)
        }
        muted=false""")
    for move, count in [('fake',0),('stealth',1),('double',2),('sprint',1)]:
        result = run("""move=>{
          launch({...trial,day:1,reward:'off',catMove:move})
          window.prouts=0
          let cat=cats[0],squat=false,sprint=false,moving=false
          const drops=[]
          for(let i=1;i<=(move==='double'?180:130);i++){
            time=i/100
            updateCats(.01)
            squat ||= cat.squat
            sprint ||= cat.sprinting
            if(piles.length>drops.length){
              const p=piles[piles.length-1]
              if(p.x!==cat.x||p.y!==cat.y||p.source!==cat.name)throw Error('remote drop')
              moving=cat.moving
              drops.push(p)
            }
          }
          draw()
          return [drops.length,squat,sprint,moving,drops.length===2&&dist(...drops)]
        }""", move)
        assert result[0]==count, (move,result)
        assert run("window.prouts")==count
        if move=='fake':
            assert result[1]
        if move=='stealth':
            assert result[3] and not result[1]
        if move=='double':
            assert 60 < result[4] < 90
        if move=='sprint':
            assert result[2]
    run('muted=true;window.prouts=0;dropPile(cats[0])')
    assert run('window.prouts===0')
    run("""cats=[];time=2.1;piles=[{...pos(100,230),born:1,ready:1.5},
      {...pos(300,220),born:0,ready:.5}];update(.01)""")
    assert run("d.target.x===300 && hasFlies(d.target)")
    run('squeak()')
    assert run("!piles.some(hasFlies)")
    run("""launch({...trial,day:1,levels:[0,0,0,1,0,0,0]});cats=[];robot.charge=0
        piles=[{...pos(350,150),ready:100}];update(.01);draw()""")
    assert run('robot.target===piles[0] && robot.x>76 && earned===0')
    run('piles=[{...pos(180,120),ready:100}];for(let i=0;i<30;i++)update(.01)')
    assert run('!piles.length && earned===1 && robot.charge>6')
    # Sealed bags grant shop credit, never a bite or a robot target.
    run("""launch({...trial,day:1,plus:true,bank:0,reward:'off',levels:[0,0,0,1,0,0,0]})
        cats=[];time=3.6;robot.charge=0;update(.01);draw()""")
    assert run('bag && !d.target && !guest.target && !robot.target')
    run('w.x=bag.x;w.y=bag.y;update(.01)')
    assert run('!bag && bank===4 && earned===0 && bonus===4')
    run('time=bagAt;distractions();time=bag.expires;distractions()')
    assert run('!bag && bank===4')
    # The magnet follows the shovel radius, including the NG+ bones.
    run("""bank=65;shop();$('[data-i="1"]').click()""")
    assert run("bank===60 && levels[1]===1")
    run("""$('[data-i="8"]').click()""")
    assert run("bank===0 && levels[8]===1 && cap(8)===1")
    run("""levels[8]=0;scheduled='coffee';spawnReward()
        const spot=pos(w.x+35,w.y)
        Object.assign(rare,spot);bag={...spot,expires:time+3};bones=[spot]
        placed=3;levels[1]=2;missions();distractions();updateReward()""")
    assert run("!!bag && !!rare && bones.length===1")
    run("levels[8]=1;levels[1]=1;missions();distractions();updateReward()")
    assert run("!!bag && !!rare && bones.length===1")
    run("placed=3;levels[1]=2;missions();distractions();updateReward()")
    assert run("!bag && !rare && !bones.length && bank===4 && coffeeUntil>time && found===1")
    # Verify a shop purchase, robot dialogue fallback and both heartbeats.
    run("""launch({...trial,day:2,bank:10,plus:false});shop()
        document.querySelector('[data-i="6"]').click()""")
    assert run('levels[6]===1 && bank===0')
    run("$('#go').click();update(.01);draw()")
    assert run('dialogue.current.voice==="Robot" && !dialogue.current.docked')
    run('cats[1].x=robot.x;cats[1].y=robot.y;draw()')
    assert run('story.textContent.includes(dialogue.current.text)')
    run('cats=[];time=2.995;update(.01);draw()')
    assert run('dialogue.current.voice==="Walter"')
    run('squeak()')
    assert run('freeze===2.5 && cool===8.5')
    run("""launch({...trial,plus:true,levels:[0,0,5,0,0,0,4]})
        cats=[];squeak();draw()""")
    assert run('freeze===4 && cool===5 && pack.length===2')
    pixels = """()=>pack.map(h=>{
        const data=c.getImageData(h.x+17*h.f-10,h.y-65,20,27).data
        let red=0
        for(let i=0;i<data.length;i+=4)
            if(data[i]===255 && data[i+1]===23 && data[i+2]===59)red++
        return red
    })"""
    small=run(pixels)
    run('update(.115);draw()')
    big=run(pixels)
    assert all(0<a<b for a,b in zip(small,big)), (small,big)
    run('for(let i=0;i<78;i++)update(.05);draw()')
    assert run('freeze===0 && cool>0')
    assert original == run('localStorage.winstonGarden')
    # The tree only exposes available skills. Staying on a hole repairs it once.
    run("launch({...trial,day:2,plus:false,bank:20,levels:Array(8).fill(0)});shop()")
    assert run("document.querySelectorAll('.item').length===7")
    run("day=7;shop()")
    assert run("document.querySelectorAll('.item').length===8")
    run("""day=8;shop();document.querySelector('[data-i="7"]').click()""")
    assert run("levels[7]===1 && bank===4")
    run("""$('#go').click();cats=[];holes.push({x:w.x,y:w.y,born:-2,direction:1})
        for(let i=0;i<15;i++)update(.05);draw()""")
    assert run("gardening.target && holes.length===1")
    run("w.x+=45;update(.05);w.x-=45;for(let i=0;i<29;i++)update(.05)")
    assert run("holes.length===1 && !gardening.used")
    run("update(.05);draw()")
    assert run("holes.length===0 && gardening.used")
    run("holes.push({x:w.x,y:w.y,born:-2,direction:1});for(let i=0;i<35;i++)update(.05)")
    assert run("holes.length===1")
    run("scheduled='seeds';spawnReward();w.x=rare.x;w.y=rare.y;updateReward()")
    assert run("gardening.used && holes.length===0")
    # Buy a faster roll, collect between frames, and pause halfway through it.
    run("""launch({...trial,day:1,plus:false,bank:8,levels:[]});shop();
        document.querySelector('[data-i="9"]').click()""")
    assert run("levels[9]===1 && bank===0")
    run("$('#go').click();cats=[];piles=[{...pos(w.x+15,w.y+18),ready:100}]")
    p.keyboard.down('ArrowRight')
    p.keyboard.press('Shift')
    p.keyboard.up('ArrowRight')
    run('update(.05);draw()')
    assert run("w.x===245 && !piles.length && earned===1 && tumbleBtn.disabled && tumble.cooldown===4.95")
    p.keyboard.press('Escape')
    p.keyboard.press('Shift')
    assert run("state==='pause' && tumble.cooldown===4.95")
    p.keyboard.press('Escape')
    run('for(let i=0;i<99;i++)update(.05)')
    assert run('!tumbleBtn.disabled && w.x===335')
    # DualSense simulated through the browser API, using the same mutable object.
    run("localStorage.clear()")
    p.goto('http://game.test/index.html')
    p.bring_to_front()
    run("""muted=true;
        window.dual={index:0,id:'DualSense Wireless Controller',connected:true,
          mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
        navigator.getGamepads=()=>[dual];window.tapPad=i=>{
          dual.buttons[i].pressed=true;pollGamepad();pollGamepad();
          dual.buttons[i].pressed=false;pollGamepad()}
        pollGamepad()""")
    assert run("$('#padHint').textContent.includes('DualSense') && $('#play').classList.contains('pad-choice')")
    assert run(cursor) == 'none'
    assert run("getComputedStyle($('#play')).cursor") == 'none'
    run('tapPad(0)')
    assert run("state==='menu' && !panel.hidden")
    p.keyboard.press('ArrowLeft')
    assert run("getComputedStyle($('#puppy')).cursor") == 'none'
    run('tapPad(1);tapPad(0);tapPad(0)')
    assert run("state==='credits'")
    run('tapPad(0);tapPad(0)')
    assert run("state==='run' && !freeze")
    assert run(cursor) == 'none'
    run('dual.axes[0]=1;pollGamepad();window.beforeWalk=w.x;update(.05);dual.axes[0]=0;pollGamepad()')
    assert run('w.x>beforeWalk')
    run('tapPad(5);tapPad(4)')
    assert run('!tumble.active && !freeze && !cool')
    run('tapPad(1);update(.05);draw()')
    assert run("tumble.active && $('#tumble kbd svg').ariaLabel==='Rond' && $('#toy kbd svg').ariaLabel==='Croix' && $('#throw kbd svg').ariaLabel==='Carré'")
    run('tapPad(0);tapPad(9)')
    assert run("state==='pause' && freeze>0")
    run('tapPad(9);dual.connected=false;pollGamepad()')
    assert run("state==='pause' && $('#toy kbd').textContent==='Espace'")
    assert run(cursor).startswith('url(')
    run('dual.connected=true;tapPad(9);plus=true;start();ammo=1;tapPad(2)')
    assert run('!!lure && !ammo')
    run('cool=0;threaten({x:100,y:140});dual.connected=false;pollGamepad();movieStep(.1)')
    assert run('closeup.paused && !resumeShot.hidden && closeup.elapsed===0')
    run('dual.connected=true;tapPad(9);tapPad(0)')
    assert run("state==='run' && freeze>0 && resumeShot.hidden")
    run('end(true);tapPad(0)')
    assert run("state==='shop' && dayComplete.hidden")
    run('bank=100;shop();pollGamepad();tapPad(13)')
    assert run("choice.dataset.i==='0'")
    # Horizontal movement follows the displayed row, not the DOM order.
    for key, skill in [(15,'1'),(13,'3'),(15,'6'),(15,'7'),(12,'5'),(14,'2')]:
        run(f'tapPad({key})')
        assert run('choice.dataset.i') == skill
    run('dual.axes[0]=-1;pollGamepad();dual.axes[0]=0;pollGamepad()')
    assert run("choice.dataset.i==='1'")
    run('tapPad(14)')
    assert run("choice.dataset.i==='0'")
    run('tapPad(0)')
    assert run('levels[0]===1 && bank<100')
    p.keyboard.press('ArrowRight')
    assert run("document.activeElement.dataset.i==='1'")
    p.keyboard.press('Enter')
    assert run("levels[1]===1 && document.activeElement.dataset.i==='1'")
    p.keyboard.press('ArrowDown')
    assert run("document.activeElement.dataset.i==='8'")
    p.keyboard.press('ArrowLeft')
    assert run("document.activeElement.dataset.i==='9'")
    run('bank=8;shop();tapPad(13);tapPad(15)')
    assert run("choice.dataset.i==='2'")
    run('tapPad(1)')
    assert run("state==='menu'")
    # A second thumb should trigger the toy without releasing Walter.
    phone = browser.new_page(has_touch=True, is_mobile=True, viewport={'width':844,'height':390})
    phone.on('pageerror', lambda error: errors.append(str(error)))
    phone.route('http://game.test/**', serve)
    phone.add_init_script('window.requestAnimationFrame = () => 0')
    phone.goto('http://game.test/index.html')
    mobile = phone.evaluate
    mobile("muted=true;$('#play').click()")
    phone.fill('#puppy', '')
    phone.tap('#go')
    assert mobile("dogName==='Digby' && state==='credits'")
    mobile("$('#skip').click();drawOpening(3.6)")
    mobile("$('#go').click();plus=true;start();update(.01);draw()")
    for size in [(390,844),(844,390),(820,1180),(1180,820)]:
        phone.set_viewport_size(dict(zip(("width","height"),size)))
        assert mobile(cursor) == "auto"
        assert mobile('''[toy,throwBtn].every(btn=>{const a=btn.getBoundingClientRect(),b=tumbleBtn.getBoundingClientRect();return b.left>=0 && b.bottom<=innerHeight && (a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top)})''')
    for width,height in [(568,320),(667,375),(844,390),(915,412)]:
        phone.set_viewport_size({'width':width,'height':height})
        toy = phone.locator('#toy').bounding_box()
        field = phone.locator('main>canvas').bounding_box()
        bone = phone.locator('#throw').bounding_box()
        assert toy['width']>=64 and toy['height']>=65, toy
        assert field['x']+field['width']<=toy['x'] and toy['x']+toy['width']<=width
        assert bone['x']>=0 and bone['x']+bone['width']<=field['x']
        assert toy['y']+toy['height']<height
    phone.tap('#tumble')
    assert mobile('tumble.active && tumble.cooldown===6')
    session = phone.context.new_cdp_session(phone)
    move = {'x':width//2,'y':height//2,'id':1}
    press = {'x':toy['x']+8,'y':toy['y']+15,'id':2}
    for touches in [[move],[move,press]]:
        session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':touches})
    assert mobile('!!goal && freeze===2 && cool===8')
    session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    mobile("start();cats=[];holes.push(pos(80,120),pos(180,120));piles=[{...pos(d.x,d.y),ready:0}];update(.01);movieStep(.1)")
    assert mobile("state==='drama'")
    for width,height in [(390,844),(568,320),(915,412)]:
        phone.set_viewport_size({'width':width,'height':height})
        rescue = phone.locator('#toy').bounding_box()
        field = phone.locator('main>canvas').bounding_box()
        assert rescue['x']>=field['x']+field['width']/2 and rescue['height']>=44
        assert rescue['x']+rescue['width']<=field['x']+field['width']
        assert rescue['y']+rescue['height']<=field['y']+field['height']
    phone.touchscreen.tap(rescue['x']+rescue['width']/2,rescue['y']+rescue['height']/2)
    assert phone.locator('#toy').bounding_box()==toy
    assert mobile("state==='run' && freeze===2 && holes.length===2")
    phone.close()
    # Exercise the actual animation loop and embedded font without a server.
    offline = browser.new_context(offline=True)
    for filename, selector in [('index.html', '#play'), ('debug.html', '#stage')]:
        page = offline.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_content((root / filename).read_text(encoding="utf-8"))
        page.wait_for_selector(selector)
        assert page.evaluate("async () => (await document.fonts.load('16px J')).length === 1")
        if filename == 'debug.html':
            page.click('#go')
            page.wait_for_selector('#toy')
            page.wait_for_function("document.querySelector('#score').textContent.includes('Jour 1/12')")
        page.close()
    offline.close()
    assert not errors, errors
    browser.close()
    print('OK')
