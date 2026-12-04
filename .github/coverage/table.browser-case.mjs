import {test,expect} from './browser-fixture.mjs';
test('rule tabs, keyboard close, and cancelling a new table',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:/a little luck/i})).toBeVisible();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'How to play'}).click();
 const dialog=page.getByRole('dialog');
 await expect(dialog.getByRole('tab',{name:'The basics'})).toHaveAttribute('aria-selected','true');
 for(const name of ['Calls & kongs','Table rules','The basics']){
  const tab=dialog.getByRole('tab',{name});
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected','true');
 }
 await page.keyboard.press('Escape');
 await expect(dialog).toBeHidden();
 await page.getByRole('button',{name:'New game',exact:true}).click();
 await dialog.getByRole('button',{name:'Keep playing'}).click();
 await expect(dialog).toBeHidden();
});
test('table preferences, stats, and a fresh deal',async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Your preferences'}).click();
 const dialog=page.getByRole('dialog');
 const sound=dialog.getByRole('switch',{name:'Tile sounds'});
 const sorting=dialog.getByRole('switch',{name:'Automatic sorting'});
 await expect(sound).toHaveAttribute('aria-checked','false');
 await sound.click();
 await expect(sound).toHaveAttribute('aria-checked','true');
 await sorting.click();
 await expect(sorting).toHaveAttribute('aria-checked','false');
 const pace=dialog.getByLabel('Computer pace');
 await pace.selectOption('350');
 await expect(pace).toHaveValue('350');
 await dialog.getByRole('button',{name:'Your stats'}).click();
 await expect(dialog.getByText('Hands played')).toBeVisible();
 await dialog.getByRole('button',{name:'Close dialog'}).click();
 await page.getByRole('button',{name:'New game',exact:true}).click();
 await dialog.getByRole('button',{name:'Shuffle & deal'}).click();
 await expect(dialog).toBeHidden();
 await expect(page.getByRole('region',{name:'Mahjongg game'})).toBeVisible();
});
test('select, deselect, and discard a tile with the keyboard',async({page})=>{
 await page.goto('/');
 const hand=page.locator('.hand-tiles[aria-label="Your hand"]');
 const tile=hand.getByRole('button').first();
 const discard=page.getByRole('button',{name:'Discard tile'});
 await expect(discard).toBeDisabled();
 await tile.click();
 await expect(tile).toHaveAttribute('aria-pressed','true');
 await expect(discard).toBeEnabled();
 await tile.click();
 await expect(tile).toHaveAttribute('aria-pressed','false');
 await expect(discard).toBeDisabled();
 const label=await tile.getAttribute('aria-label');
 expect(label).toBeTruthy();
 await tile.click();
 await page.keyboard.press('Enter');
 await expect(page.getByTitle('You discarded '+label,{exact:true})).toBeVisible();
});
test('hint, collected flowers, and cancelling then confirming stats reset',async({page})=>{
 await page.addInitScript(()=>{
  if(localStorage.getItem('mesa-stats-v1')===null){
   localStorage.setItem('mesa-stats-v1',JSON.stringify({played:4,won:2,points:30,best:18,lastGame:'known-history'}));
  }
 });
 await page.goto('/');
 const dialog=page.getByRole('dialog');
 await page.getByRole('button',{name:'Give me a hint'}).click();
 await expect(page.getByRole('button',{name:'Dismiss hint'})).toBeVisible();
 await page.getByRole('button',{name:'Dismiss hint'}).click();
 await expect(page.getByRole('button',{name:'Dismiss hint'})).toBeHidden();
 await page.getByRole('button',{name:'View collected bonus flowers'}).click();
 await expect(dialog.getByRole('heading',{name:'A little flower power.'})).toBeVisible();
 await dialog.getByRole('button',{name:'Close dialog'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Your stats'}).click();
 await expect(dialog.getByText(/50% win rate/)).toBeVisible();
 await dialog.getByRole('button',{name:'Reset saved stats'}).click();
 await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(dialog.getByText(/50% win rate/)).toBeVisible();
 await dialog.getByRole('button',{name:'Reset saved stats'}).click();
 await dialog.getByRole('button',{name:'Yes, clear saved stats'}).click();
 await expect(dialog.getByText('Your story begins with the first hand.')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mesa-stats-v1')).played)).toBe(0);
});
test('table shortcuts sort tiles, teach a first hand, and recover invalid stats',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('mesa-stats-v1','{broken'));
 await page.goto('/');
 const dialog=page.getByRole('dialog');
 await page.getByRole('button',{name:/first time at the table/i}).click();
 await expect(dialog.getByRole('heading',{name:'Your first hand starts here.'})).toBeVisible();
 await dialog.getByRole('button',{name:'Back to the table'}).click();
 await page.getByRole('button',{name:'Need a hand?'}).click();
 await expect(dialog.getByRole('heading',{name:'The rules of this table.'})).toBeVisible();
 await dialog.getByRole('button',{name:'Back to the table'}).click();
 await page.getByRole('button',{name:'Sorted by suit'}).click();
 await expect(page.getByRole('status')).toContainText('Tiles are now shown in draw order.');
 await expect(page.getByRole('button',{name:'Sort tiles'})).toHaveAttribute('aria-pressed','false');
 await page.getByRole('button',{name:'Sort tiles'}).click();
 await expect(page.getByRole('status')).toContainText('Tiles sorted by suit and number.');
 await expect(page.getByRole('button',{name:'Sorted by suit'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Your stats'}).click();
 await expect(dialog.getByText('Your story begins with the first hand.')).toBeVisible();
});
test('table controls toggle sound and an opponent takes a turn after a discard',async({page})=>{
 await page.clock.install({time:new Date('2026-06-15T12:00:00Z')});
 await page.goto('/');
 await page.getByRole('button',{name:'Table settings'}).click();
 const dialog=page.getByRole('dialog');
 await dialog.getByLabel('Computer pace').selectOption('350');
 await dialog.getByRole('button',{name:'All set'}).click();
 await page.getByRole('button',{name:'Turn sound on'}).click();
 await expect(page.getByRole('button',{name:'Turn sound off'})).toBeVisible();
 const tile=page.locator('.hand-tiles[aria-label="Your hand"]').getByRole('button').first();
 await tile.click();
 await page.getByRole('button',{name:'Discard tile'}).click();
 await page.clock.runFor(2000);
 await expect(page.locator('[title^="Mila discarded "], [title^="Lito discarded "], [title^="Rosa discarded "]').first()).toBeVisible();
 await page.getByRole('button',{name:'Turn sound off'}).click();
 await expect(page.getByRole('button',{name:'Turn sound on'})).toBeVisible();
});

test('self-drawn Mahjongg credits the result once and carries points to the next hand',async({page})=>{
 await page.addInitScript(()=>{Math.random=()=>36644/4294967296;});
 await page.goto('/');
 await page.getByRole('button',{name:'Mahjongg!',exact:true}).click();
 const dialog=page.getByRole('dialog');
 await expect(dialog.getByRole('heading',{name:'Mahjongg! Nicely played.'})).toBeVisible();
 await expect(dialog).toContainText('BÚNOT · SELF-DRAWN WIN');
 await expect(dialog).toContainText('Five sets and a pair, all brought together.');
 await expect(dialog.locator('.result-score strong')).toHaveText(/\+40\s*pts/);
 const stats=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mesa-stats-v1')));
 await expect.poll(stats).toMatchObject({played:1,won:1,points:40,best:40});
 const credited=await stats();

 await dialog.getByRole('button',{name:'Look at the table'}).click();
 await expect(dialog).toBeHidden();
 await page.getByRole('button',{name:'View result'}).click();
 await expect(dialog.locator('.result-score strong')).toHaveText(/\+40\s*pts/);
 expect(await stats()).toEqual(credited);
 await page.evaluate(()=>{Math.random=()=>81545/4294967296;});
 await dialog.getByRole('button',{name:'Play another hand'}).click();
 await expect(dialog).toBeHidden();
 await expect(page.locator('.score-row--you strong')).toHaveText('40');

 await page.getByRole('button',{name:'Mahjongg!',exact:true}).click();
 await expect(dialog).toContainText('Seven pairs and a pung. A beautiful siete pares.');
 await expect(dialog.locator('.result-score strong')).toHaveText(/\+36\s*pts/);
 await expect.poll(stats).toMatchObject({played:2,won:2,points:76,best:40});
 expect((await stats()).lastGame).not.toBe(credited.lastGame);
});

test('secret kang banks a bonus and draws a replacement without passing the turn',async({page})=>{
 await page.addInitScript(()=>{Math.random=()=>345/4294967296;});
 await page.goto('/');
 const hand=page.locator('.hand-tiles[aria-label="Your hand"]');
 const flowers=page.getByRole('button',{name:'View collected bonus flowers'});
 const before=Number((await flowers.innerText()).match(/\d+/)?.[0]);
 expect(Number.isFinite(before)).toBe(true);
 await expect(hand.getByRole('button',{name:'8 Dots',exact:true})).toHaveCount(4);
 await page.getByRole('button',{name:'Secret kang',exact:true}).click();
 const sets=page.locator('[aria-label="Your declared sets"]');
 await expect(sets.getByText('secret kang')).toBeVisible();
 await expect(hand.getByRole('button',{name:'8 Dots',exact:true})).toHaveCount(0);
 await expect(hand.locator('.tile--drawn')).toHaveAttribute('aria-label','7 Bamboo');
 await expect(flowers).toHaveText(new RegExp('^\\s*'+(before+1)+'\\s*flowers\\s*$','i'));
 await expect(page.locator('.turn-pill')).toHaveText('Your turn');
 await expect(page.getByRole('button',{name:'Draw a tile'})).toHaveCount(0);
});
