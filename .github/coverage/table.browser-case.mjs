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

test('rules trap focus and close via the backdrop without stealing a table shortcut',async({page})=>{
 await page.goto('/');
 const open=page.getByRole('button',{name:'Our table rules'});
 await open.click();
 const dialog=page.getByRole('dialog');
 const close=dialog.getByRole('button',{name:'Close dialog'});
 const last=dialog.getByRole('button',{name:'Back to the table'});
 await expect(dialog.getByRole('tab',{name:'Table rules'})).toHaveAttribute('aria-selected','true');
 await expect(close).toBeFocused();
 await page.keyboard.press('Shift+Tab');
 await expect(last).toBeFocused();
 await page.keyboard.press('Tab');
 await expect(close).toBeFocused();
 await page.locator('.modal-backdrop').click({position:{x:1,y:1}});
 await expect(dialog).toBeHidden();
 await expect(open).toBeFocused();
 await page.keyboard.press('Control+h');
 await expect(page.getByRole('button',{name:'Dismiss hint'})).toBeHidden();
 await page.keyboard.press('h');
 await expect(page.getByRole('button',{name:'Dismiss hint'})).toBeVisible();
 await expect(page.locator('.tile--suggested')).toBeFocused();
});

test('unsupported fullscreen gives useful feedback and does not interrupt play',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(Element.prototype,'requestFullscreen',{value:()=>Promise.reject(new Error('not available'))});
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Expand table'}).click();
 await expect(page.getByRole('status')).toContainText('Fullscreen isn’t available in this browser.');
 await page.getByRole('button',{name:'Dismiss hint'}).click();
 await expect(page.getByRole('status')).not.toContainText('Fullscreen isn’t available');
});

const humanHand=page=>page.locator('.hand-tiles[aria-label="Your hand"]');
const button=(page,name)=>page.getByRole('button',{name,exact:true});
async function advanceTo(page,loc){
 for(let frame=0;frame<35;frame++){
  if(await loc.isVisible())return;
  await page.clock.runFor(900);
 }
 await expect(loc).toBeVisible();
}
async function playSeed(page,seed,actions){
 await page.addInitScript(s=>{Math.random=()=>s/4294967296;},seed);
 await page.clock.install({time:new Date('2026-06-15T12:00:00Z')});
 await page.goto('/');
 const discard=button(page,'Discard tile');
 for(const action of actions){
  if(action.startsWith('discard ')){
   const tile=humanHand(page).getByRole('button',{name:action.slice(8),exact:true}).first();
   await advanceTo(page,tile);
   for(let step=0;step<35 && !(await tile.isEnabled());step++)await page.clock.runFor(900);
   await tile.click();
   await discard.click();
  }else{
   const target=button(page,action);
   await advanceTo(page,target);
   await target.click();
  }
 }
}
test('a player may take Pung, take Chow, draw, and still see the opponent result',async({page})=>{
 await playSeed(page,1,['discard 9 Dots','Pung','discard 1 Bamboo','Chow 4·5','discard 2 Characters',
  'Draw a tile','discard 8 Dots','Chow 6·7','discard 6 Dots','Draw a tile','discard 7 Dots','Draw a tile','discard 2 Characters']);
 const result=page.getByRole('dialog');
 await advanceTo(page,result);
 await expect(result.getByRole('heading',{name:'Lito takes this hand.'})).toBeVisible();
 await expect(page.locator('.opponent-tiles--revealed')).toHaveCount(1);
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mesa-stats-v1')))).toMatchObject({played:1,won:0,points:0});
});
test('simultaneous winning calls follow clockwise priority instead of the human seat',async({page})=>{
 await playSeed(page,2,['discard 9 Bamboo','Pung','discard 8 Dots','Draw a tile','discard 8 Characters','Draw a tile',
  'discard 2 Characters','Pung','discard 8 Bamboo']);
 const win=button(page,'Mahjongg!');
 await advanceTo(page,win);
 await expect(button(page,'Pung')).toBeVisible();
 await win.click();
 const result=page.getByRole('dialog');
 await expect(result).toContainText('TÓDAS · WIN BY DISCARD');
 await expect(result.getByRole('heading',{name:'Lito takes this hand.'})).toBeVisible();
 await expect(result.locator('.winning-meld').first()).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mesa-stats-v1')))).toMatchObject({played:1,won:0});
});
test('a legal discard call can be passed and play resumes automatically',async({page})=>{
 await playSeed(page,1,['discard 9 Dots']);
 const pass=button(page,'Pass');
 await advanceTo(page,pass);
 await expect(button(page,'Pung')).toBeVisible();
 await pass.click();
 await expect(pass).toBeHidden();
 await page.clock.runFor(1000);
 await expect(page.getByRole('dialog')).toBeHidden();
});


test('a human tódas win credits points when no earlier seat has a winning claim',async({page})=>{
 await playSeed(page,3,['discard 9 Bamboo','Draw a tile','discard 1 Dots','Pung','discard 3 Dots',
  'Chow 2·3','discard 4 Dots','Chow 4·5','discard 6 Characters','Mahjongg!']);
 const result=page.getByRole('dialog');
 await expect(result).toContainText('TÓDAS · WIN BY DISCARD');
 await expect(result.getByRole('heading',{name:'Mahjongg! Nicely played.'})).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mesa-stats-v1')))).toMatchObject({played:1,won:1});
});

test('a called Kang and Sagása draw replacements and keep the active turn',async({page})=>{
 await playSeed(page,17,['discard 9 Dots','Chow 6·7','discard 1 Dots','Draw a tile','discard 9 Dots','Pung',
  'discard 3 Characters','Draw a tile','discard 3 Bamboo','Draw a tile','discard 3 Dots','Kang']);
 const hand=humanHand(page),declared=page.locator('[aria-label="Your declared sets"]');
 await expect(declared.getByText('kang',{exact:true})).toHaveCount(1);
 const fourth=await hand.locator('.tile--drawn').getAttribute('aria-label');
 await button(page,'Sagása').click();
 await expect(declared.getByText('kang',{exact:true})).toHaveCount(2);
 await expect(hand.locator('.tile--drawn')).not.toHaveAttribute('aria-label',fourth);
 await expect(page.locator('.turn-pill')).toHaveText('Your turn');
});

test('an exhausted wall records a played hand without awarding a win',async({page})=>{
 test.setTimeout(60000);
 await playSeed(page,288,['discard 1 Bamboo','Chow 2·3','discard 9 Dots','Draw a tile',
 'discard 8 Bamboo','Draw a tile','discard 6 Characters','Kang','discard 6 Bamboo',
 'Draw a tile','discard 8 Dots','Draw a tile','discard 9 Bamboo','Draw a tile','discard 1 Dots',
 'Draw a tile','discard 8 Dots','Draw a tile','discard 7 Dots','Pung','discard 3 Dots',
 'Draw a tile','discard 9 Bamboo','Draw a tile','discard 2 Dots','Draw a tile','discard 6 Dots',
 'Draw a tile','discard 1 Dots','Draw a tile','discard 3 Dots']);
 const result=page.getByRole('dialog');
 await advanceTo(page,result);
 await expect(result.getByRole('heading',{name:'Sometimes, it’s a draw.'})).toBeVisible();
 await expect(result.locator('.result-score')).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mesa-stats-v1')))).toMatchObject({played:1,won:0,points:0});
});

test('sound and storage failures do not prevent a win or a session stats reset',async({page})=>{
 await page.addInitScript(()=>{
  Math.random=()=>36644/4294967296;
  Object.defineProperty(window,'AudioContext',{value:class {constructor(){throw Error('Audio disabled');}}});
  Storage.prototype.setItem=()=>{throw Error('Storage disabled');};
 });
 await page.goto('/');
 await page.getByRole('button',{name:'Turn sound on'}).click();
 await button(page,'Mahjongg!').click();
 const dialog=page.getByRole('dialog');
 await expect(dialog.getByRole('heading',{name:'Mahjongg! Nicely played.'})).toBeVisible();
 await dialog.getByRole('button',{name:'Look at the table'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Your stats'}).click();
 await expect(dialog.getByText(/100% win rate/)).toBeVisible();
 await dialog.getByRole('button',{name:'Reset saved stats'}).click();
 await dialog.getByRole('button',{name:'Yes, clear saved stats'}).click();
 await expect(dialog.getByText('Your story begins with the first hand.')).toBeVisible();
 await dialog.getByRole('button',{name:'Close dialog'}).click();
 await button(page,'View result').click();
 await expect(dialog.getByRole('heading',{name:'Mahjongg! Nicely played.'})).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('mesa-stats-v1'))).toBeNull();
});
test('a collection can be empty for one seat and still open from an opponent badge',async({page})=>{
 await page.addInitScript(()=>{Math.random=()=>30/4294967296;});
 await page.goto('/');
 await page.getByRole('button',{name:'View Mila’s bonus flowers'}).click();
 const dialog=page.getByRole('dialog');
 await expect(dialog.getByText('No flowers collected yet.')).toHaveCount(1);
 await expect(dialog.locator('.bonus-tile-grid .tile-art').first()).toBeVisible();
});
