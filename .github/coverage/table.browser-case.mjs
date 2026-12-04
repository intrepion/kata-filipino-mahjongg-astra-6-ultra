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
