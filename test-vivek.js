const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.emulate(puppeteer.KnownDevices['iPhone 12']);
  await page.goto('https://vivek9patel.github.io/', {waitUntil: 'networkidle2'});
  await page.screenshot({path: 'vivek-mobile.png'});
  await browser.close();
})();
