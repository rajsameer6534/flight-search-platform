const puppeteer = require('puppeteer-core');

async function testFullFlightExtraction() {
  console.log('Testing full 70+ flight extraction for DEL -> IXR on 2026-09-20...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1280,1200',
      '--blink-settings=imagesEnabled=false',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
    );

    const targetUrl = 'https://www.google.com/travel/flights?q=Flights%20to%20IXR%20from%20DEL%20on%202026-09-20%20oneway';
    console.log('Navigating to:', targetUrl);
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });

    await new Promise(r => setTimeout(r, 4000));

    // Click all "Show more flights" / expandable buttons and scroll down
    await page.evaluate(async () => {
      // Find buttons with "more flights" or expand text
      const buttons = Array.from(document.querySelectorAll('button'));
      buttons.forEach(btn => {
        const txt = btn.innerText || btn.getAttribute('aria-label') || '';
        if (txt.toLowerCase().includes('more') || txt.toLowerCase().includes('other') || txt.toLowerCase().includes('flights')) {
          try { btn.click(); } catch(e) {}
        }
      });

      // Scroll down in steps to trigger lazy-loaded flights
      for (let i = 0; i < 10; i++) {
        window.scrollBy(0, 1000);
        await new Promise(r => setTimeout(r, 300));
      }
    });

    await new Promise(r => setTimeout(r, 2500));

    const allCards = await page.evaluate(() => {
      const results = [];
      const rows = document.querySelectorAll('li.pIav2d, [role="listitem"], div.yR1fYc');
      rows.forEach((row) => {
        const text = row.innerText;
        if (text && text.includes('₹') && (text.includes('AM') || text.includes('PM') || text.includes(':'))) {
          results.push(text);
        }
      });
      return results;
    });

    console.log('Total Scraped Live Flight Cards:', allCards.length);
    console.log('Sample Flights (first 5 and last 2):');
    allCards.slice(0, 5).forEach((c, idx) => console.log(`[${idx+1}]`, c.replace(/\n+/g, ' | ')));
    if (allCards.length > 5) {
      allCards.slice(-2).forEach((c, idx) => console.log(`[${allCards.length - 1 + idx}]`, c.replace(/\n+/g, ' | ')));
    }
  } catch (err) {
    console.error('Test error:', err.message);
  } finally {
    await browser.close();
  }
}

testFullFlightExtraction();
