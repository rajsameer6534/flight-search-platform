const puppeteer = require('puppeteer-core');

async function testScrape() {
  console.log('Launching Headless Chrome...');
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--window-size=1280,800',
      ],
    });

    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
    );

    const targetUrl = 'https://www.google.com/travel/flights?q=Flights%20to%20PNQ%20from%20CCU%20on%202026-09-19';
    console.log('Navigating to:', targetUrl);
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });

    await page.waitForTimeout ? page.waitForTimeout(4000) : new Promise(r => setTimeout(r, 4000));

    const flightCards = await page.evaluate(() => {
      const results = [];
      const rows = document.querySelectorAll('li.pIav2d, [role="listitem"]');
      rows.forEach((row) => {
        const text = row.innerText;
        if (text && text.includes('₹')) {
          results.push(text);
        }
      });
      return results;
    });

    console.log('Scraped Live Flight Cards Count:', flightCards.length);
    if (flightCards.length > 0) {
      console.log('Sample Live Card:');
      console.log(flightCards[0]);
    }
  } catch (err) {
    console.error('Scrape error:', err.message);
  } finally {
    if (browser) await browser.close();
  }
}

testScrape();
