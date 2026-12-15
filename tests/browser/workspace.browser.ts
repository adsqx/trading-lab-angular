import { expect, test } from '@playwright/test';

test('loads the instrument by URL and keeps layout on back and reload', async ({ page }) => {
  await page.goto('/rynki?uklad=obecny&szerokosc=pelna');
  const instrument = page.getByRole('link', { name: /ETH\s*\/\s*USDT|ETHUSDT/i }).first();
  await expect(instrument).toBeVisible();
  await instrument.click();
  await expect(page).toHaveURL(/\/rynki\/ETHUSDT\?uklad=obecny&szerokosc=pelna/);
  await expect(page.locator('canvas.worker-chart')).toHaveAttribute('data-visible-bars', /^[1-9]\d*$/);
  await page.reload();
  await expect(page).toHaveTitle(/ETHUSDT/);
  await page.goBack();
  await expect(page).toHaveURL(/\/rynki\?uklad=obecny&szerokosc=pelna/);
  await expect(instrument).toBeVisible();
});

test('charts allow annotations and undo', async ({ page }) => {
  await page.goto('/rynki/BTCUSDT');
  const chart = page.locator('canvas.worker-chart');
  await expect(chart).toHaveAttribute('data-visible-bars', /^[1-9]\d*$/);
  await page.getByRole('button', { name: 'Linia', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Linia', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await chart.click({ position: { x: 65, y: 65 } });
  await chart.click({ position: { x: 180, y: 100 } });
  await expect(chart).toHaveAttribute('data-line-count', '1');
  await page.getByRole('button', { name: 'Cofnij linię' }).click();
  await expect(chart).toHaveAttribute('data-line-count', '0');
});

test('the chat renders a streamed local answer and clears it', async ({ page }) => {
  await page.goto('/czat');
  const input = page.getByRole('textbox', { name: 'Pytanie do przewodnika' });
  await input.fill('Co to jest spread?');
  const log = page.getByRole('log', { name: 'Wiadomości' });
  await page.getByRole('button', { name: 'Wyślij', exact: true }).click();
  await expect(log).toHaveAttribute('aria-busy', 'true');
  await expect(log).toContainText('Co to jest spread?');
  await expect(log).toHaveAttribute('aria-busy', 'false');
  await expect(log.locator('.guide-answer').last()).toContainText(/spread/i);
  await page.getByRole('button', { name: 'Wyczyść', exact: true }).click();
  await expect(log).not.toContainText('Co to jest spread?');
});

test('falls back to a live main-thread Canvas without OffscreenCanvas', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'transferControlToOffscreen');
  });
  await page.goto('/rynki/BTCUSDT');
  const chart = page.locator('canvas.worker-chart');
  await expect(chart).toHaveAttribute('data-renderer', 'main');
  await expect(chart).toHaveAttribute('data-visible-bars', /^[1-9]\d*$/);
  await expect(page.getByRole('button', { name: 'Przybliż wykres' })).toBeEnabled();
});

test('market directory, analytics and inert orders use distinct routes', async ({page})=>{
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/rynki/NIEZNANA?uklad=nastepny-z-boksami&szerokosc=marginesy');
  await expect(page).toHaveURL(/\/rynki\?uklad=nastepny-z-boksami&szerokosc=marginesy/);
  const search=page.getByRole('searchbox',{name:'Szukaj instrumentu w symulatorze'});
  await search.fill('ETH USDC');
  await expect(page.locator('.public-market-row')).toHaveCount(1);
  await expect(page.locator('.public-market-row')).toContainText('ETHUSDC');
  await page.goto('/analityka');
  await page.getByRole('button',{name:'3 d',exact:true}).click();
  await expect(page.getByRole('button',{name:'3 d',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('img',{name:/Historia ceny/})).toBeVisible();
  await page.getByRole('searchbox',{name:'Szukaj pary'}).fill('ETH');
  await expect(page.getByRole('table').getByRole('row').nth(1)).toContainText('ETH');
  const nav=page.getByRole('navigation',{name: /Nawigacja mobilna|^Nawigacja$/});
  await nav.getByRole('link',{name:'Zlecenia',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Zlecenia',exact:true})).toBeVisible();
  await expect(page.getByText('Symulator pokazuje fikcyjny rynek. Zlecenia nie są obsługiwane.',{exact:true}).last()).toBeVisible();
  expect(errors).toEqual([]);
});

test('theme and layouts apply; chart worker remains the preferred renderer',async({page},info)=>{
  await page.goto('/');
  const shell=page.locator('.shell');
  const chart=page.locator('canvas.worker-chart');
  await expect(chart).toHaveAttribute('data-renderer','worker');
  await expect(chart).toHaveAttribute('data-visible-bars',/^[1-9]\d*$/);
  await page.getByRole('button',{name:'Przełącz motyw',exact:true}).click();
  await expect(shell).toHaveAttribute('data-theme','light');
  if(info.project.name==='mobile'){
    await page.getByRole('combobox',{name:'Układ panelu',exact:true}).selectOption('nastepny-z-boksami');
    await expect(shell).toHaveAttribute('data-mobile-cards','true');
  }else{
    await page.getByRole('button',{name:'Następny',exact:true}).click();
    await expect(shell).toHaveAttribute('data-layout-surface','edge-to-edge');
  }
  await page.getByRole('button',{name:/Następna karta:/}).click();
  await expect(page.getByRole('heading',{name:'Ethereum',exact:true})).toBeVisible();
});

test('shared extra query survives a layout choice, navigation and browser back',async({page},info)=>{
  await page.goto('/rynki/NIEZNANA?uklad=nastepny&szerokosc=marginesy&referencja=test#sprawdz');
  const mobile=info.project.name==='mobile';
  const wanted=mobile?'nastepny-z-boksami':'wczesniejszy';
  if(mobile)await page.getByRole('combobox',{name:'Układ panelu',exact:true}).selectOption(wanted);
  else await page.getByRole('button',{name:'Wcześniejszy',exact:true}).click();
  await page.waitForURL(u=>u.searchParams.get('uklad')===wanted);
  const target=page.getByRole('navigation',{name:mobile?'Nawigacja mobilna':'Nawigacja',exact:true}).getByRole('link',{name:'Analityka',exact:true});
  await expect(target).toHaveAttribute('href',new RegExp('uklad='+wanted));
  await expect(target).toHaveAttribute('href',/referencja=test/);
  if(mobile)await target.tap();else await target.click();
  await expect(page).toHaveURL(/\/analityka\?/);
  await page.goBack();
  await page.waitForURL(u=>u.pathname==='/rynki'&&u.searchParams.get('uklad')===wanted);
  expect(new URL(page.url()).hash).toBe('#sprawdz');
});
