const puppeteer = require('puppeteer-core');

async function debugGoogleFlights() {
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

    const targetUrl = 'https://www.google.com/travel/flights?q=Flights%20to%20IXR%20from%20DEL%20on%202026-09-20';
    console.log('Navigating to:', targetUrl);
    await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 25000 });

    const info = await page.evaluate(() => {
      // List all buttons text
      const btns = Array.from(document.querySelectorAll('button')).map(b => b.innerText).filter(Boolean);
      // List all headings
      const h3s = Array.from(document.querySelectorAll('h3, h4, [role="heading"]')).map(h => h.innerText).filter(Boolean);
      // Check li count
      const lis = document.querySelectorAll('li').length;
      // Check flight items
      const flightRows = Array.from(document.querySelectorAll('li.pIav2d, [role="listitem"], div.yR1fYc')).map(el => el.innerText).filter(t => t && t.includes('₹'));

      return { btns, h3s, lis, flightRowsCount: flightRows.length, sampleRow: flightRows[0] };
    });

    console.log('DEBUG INFO:', JSON.stringify(info, null, 2));

    // Try finding the specific "more flights" button
    const moreBtnSelector = await page.evaluate(() => {
      const moreBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText && (b.innerText.toLowerCase().includes('more') || b.innerText.toLowerCase().includes('other flights')));
      if (moreBtn) {
        moreBtn.click();
        return moreBtn.innerText;
      }
      return null;
    });

    console.log('Clicked more btn:', moreBtnSelector);

    await new Promise(r => setTimeout(r, 3000));

    const afterClickCount = await page.evaluate(() => {
      const flightRows = Array.from(document.querySelectorAll('li.pIav2d, [role="listitem"], div.yR1fYc')).map(el => el.innerText).filter(t => t && t.includes('₹'));
      return flightRows.length;
    });

    console.log('Flight rows after expanding:', afterClickCount);

  } catch (err) {
    console.error('Debug error:', err.message);
  } finally {
    await browser.close();
  }
}

debugGoogleFlights();
