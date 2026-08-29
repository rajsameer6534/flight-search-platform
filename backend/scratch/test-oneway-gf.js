const puppeteer = require('puppeteer-core');

async function testOneWay() {
  console.log('Testing One Way Google Flights for DEL -> IXR on 2026-09-20...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1280,1000',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
    );

    const targetUrl = 'https://www.google.com/travel/flights?q=one%20way%20flights%20from%20DEL%20to%20IXR%20on%202026-09-20';
    console.log('Navigating to:', targetUrl);
    await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 25000 });

    await new Promise(r => setTimeout(r, 4000));

    const cards = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('li.pIav2d, [role="listitem"], div.yR1fYc'))
        .map(el => el.innerText)
        .filter(t => t && t.includes('₹'));
    });

    console.log('Total cards found:', cards.length);
    cards.forEach((c, idx) => console.log(`[${idx+1}]`, c.replace(/\n+/g, ' | ')));
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await browser.close();
  }
}

testOneWay();
