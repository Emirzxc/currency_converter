# Convertly — Currency Converter with API Integration

## Project Description
A responsive web app that converts one currency into another using live exchange rates from a public API. Final project, Ala-Too International University.

## Main Features
- Live conversion that updates as you type (no page reload)
- Searchable currency picker (search by code or name, keyboard support)
- Swap button with animation
- Interactive rate chart (1W, 1M, 1Y, 5Y) with High/Low markers, hover tooltip and % change
- Multi-currency view: one amount shown in 5 default currencies (KGS, RUB, KZT, EUR, CNY); add up to 10, remove any, choice saved
- Last 5 conversions saved in `localStorage` (with Clear button)
- Current rate, inverse rate and last update time
- Loading state, API error message and Retry button, toast notifications
- Validation of empty, zero, negative and non-numeric input

## Technologies Used
HTML5, CSS3, Vanilla JavaScript, Fetch API, localStorage.

## API Information
[Free Currency Exchange Rates API](https://github.com/fawazahmed0/exchange-api) (fawazahmed0): free, no API key, 200+ currencies, one file per date (used for the chart history). The app shows only real fiat currencies (about 65), not crypto. If the jsDelivr CDN fails, the code falls back to `currency-api.pages.dev`.

**Endpoint (current rates, base USD):** `GET https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json`
**Endpoint (history):** `.../currency-api@YYYY-MM-DD/v1/currencies/usd.json`

## Project Structure
```
index.html
css/style.css
js/api.js        # network + conversion formula
js/chart.js      # SVG chart
js/picker.js     # searchable currency dropdown
js/script.js     # UI, validation, history
favicon.ico      # site icon made from the Ala-Too logo
assets/          # logo, icons, screenshots, QR code
presentation/    # PPTX / PDF
make_qr.py
```

## How to Run Locally
No installation needed. Open `index.html` in a browser, or run `python -m http.server 8000` and visit http://localhost:8000. Internet is required for the API.

## Currency Conversion Formula
The API gives rates against USD, so any pair is converted through USD:

`target = amount / rates[from] * rates[to]`

## How the API Integration Works
`fetchRates()` in `js/api.js` sends `fetch()` to the endpoint, checks `res.ok` and `result === "success"`, then returns the rates. Rates are cached for 1 hour. For the chart, `fetchHistory()` downloads rate files for sampled dates in parallel (1W: daily, 1M: every 2 days, 1Y: every 15 days, 5Y: every 60 days) and computes the pair rate for each. Days that fail are skipped. The API has one rate per day, so there is no intraday chart. Errors are caught in `script.js`, which shows a message and a Retry button.

## localStorage
- `convertly_history` — the last 5 conversions (JSON array)
- `convertly_multi` — currencies chosen in the multi-currency view
- `convertly_rates` — cached API response

## Screenshots
![Desktop](assets/screenshot-desktop.png)
![Mobile](assets/screenshot-mobile.png)

## Deployment (GitHub Pages)
Repository → Settings → Pages → Branch `main` / root → Save. Live URL: _add after publishing_.

## Author
Omurkanov Emir, group CSC25, Ala-Too International University. Design reference: [Figma](https://www.figma.com/community/file/1699425231960056561/build-convertly-currency-converter)
