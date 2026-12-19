'use strict';
// Fixture: node color-trap-browser.cjs /path/to/built/index.html
// Preview: node color-trap-browser.cjs https://janisp123.github.io/color-trap/ <sha>
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const { chromium } = require('playwright');

async function serveFixture(file) {
  const html = await fs.readFile(file, 'utf8');
  const server = http.createServer((request, response) => {
    if (request.method !== 'GET' || request.url !== '/') { response.writeHead(404).end(); return; }
    response.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html);
  });
  await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve));
  return {server, origin: 'http://127.0.0.1:'+server.address().port+'/'};
}
async function check(browser, url, expectedSha, fault = false) {
  const page = await browser.newPage({locale:'en-US', viewport:{width:430,height:900}});
  page.setDefaultTimeout(2500);
  try {
    page.on('pageerror', err => console.error('Browser error:',err.message));
    await page.addInitScript(() => {
      let state = 0x434f4c52;
      Math.random = () => {
        state = (Math.imul(state,1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      };
    });
    if (fault) await page.addInitScript(() => {
      document.addEventListener('click', event => {
        if (event.target.closest?.('#board button')) event.stopImmediatePropagation();
      }, true);
    });
    await page.route('**/*', route => {
      const target = new URL(route.request().url()), allowed = new URL(url);
      return target.origin === allowed.origin ? route.continue() : route.abort();
    });
    if (expectedSha) {
      const stamp = new URL('color-trap-build.txt',url);
      const response = await page.goto(stamp.href,{waitUntil:'domcontentloaded',timeout:4500});
      assert.equal(response?.status(),200,'preview marker status');
      assert.equal(page.url(),stamp.href,'no marker redirect');
      assert.equal((await page.locator('body').textContent()).trim(),expectedSha,'exact preview build');
    }
    const response = await page.goto(url,{waitUntil:'domcontentloaded',timeout:4500});
    assert.equal(response?.status(),200);
    if (expectedSha) {
      assert.equal(page.url(),url,'no staging redirect');
      assert.ok((await page.content()).includes(expectedSha),'page build is stamped');
    }
    await page.locator('#start').click();
    await page.locator('#gameScreen').waitFor({state:'visible'});
    const tiles = page.locator('#board button');
    await tiles.nth(8).waitFor();
    assert.equal(await tiles.count(),9,'board should have nine choices');
    const indices = await page.evaluate(() => {
      const word=document.querySelector('#word'), rule=document.querySelector('#ruleCard0').getAttribute('aria-label');
      const [shape]=[...document.querySelector('#shape').classList].filter(x=>x!=='big-shape');
      const probe=document.createElement('span'); document.body.append(probe);
      const picks=[...document.querySelectorAll('#board button')].map((tile,i)=>{
        const piece=tile.firstElementChild;
        const label=tile.getAttribute('aria-label').toLowerCase();
        if(rule==='Match the named colour') return label.startsWith(word.textContent.trim().toLowerCase()+' ')?i:-1;
        if(rule==='Match the shape') return piece.classList.contains(shape)?i:-1;
        if(rule==='Match the letter colour') {
          probe.style.color=piece.style.getPropertyValue('--piece-color');
          return getComputedStyle(probe).color===getComputedStyle(word).color?i:-1;
        }
        throw new Error('Unrecognized public rule: '+rule);
      }).filter(i=>i>=0);
      probe.remove(); return picks;
    });
    assert.ok(indices.length===2||indices.length===3,'exactly two or three matching choices');
    await tiles.nth(indices[0]).click();
    try { await page.waitForFunction(() => document.querySelector('#score').textContent === '10', null, {timeout:1400}); }
    catch {
      const value=await page.locator('#score').textContent();
      assert.equal(value,'10','correct tile must change score to 10');
    }
    assert.equal(await page.locator('#streak').textContent(),'1','correct tile must increment streak');
    console.log('PASS: start, nine tiles, correct click gives 10 points and streak 1');
  } finally { await page.close(); }
}
(async () => {
  const [target,sha]=process.argv.slice(2);
  assert.ok(target,'pass a built HTML fixture or the exact public preview URL');
  let fixture, browser;
  try {
    if (!target.startsWith('https:')) {
      assert.equal(sha,undefined);
      fixture=await serveFixture(target);
    } else {
      assert.equal(target,'https://janisp123.github.io/color-trap/');
      assert.match(sha??'',/^[a-f0-9]{40}$/);
    }
    browser=await chromium.launch({headless:true,timeout:7000,...(process.env.COLOR_TRAP_BROWSER_CHANNEL ? {channel: process.env.COLOR_TRAP_BROWSER_CHANNEL} : {})});
    await check(browser,fixture?.origin??target,sha);
    if (fixture) {
      await assert.rejects(check(browser,fixture.origin,undefined,true), {
        code:'ERR_ASSERTION',message:/correct tile must change score to 10/
      });
      console.log('PASS: broken click handler rejected at the score assertion');
    }
  } finally {
    if (browser) await browser.close();
    if (fixture) fixture.server.close();
  }
})().catch(err=>{console.error(err.message);process.exitCode=1;});
