// ===== UI layer =====
const NAMES = { USD:'US Dollar', EUR:'Euro', GBP:'British Pound', KGS:'Kyrgyzstani Som', RUB:'Russian Ruble', KZT:'Kazakhstani Tenge', CNY:'Chinese Yuan', JPY:'Japanese Yen', TRY:'Turkish Lira', CHF:'Swiss Franc', CAD:'Canadian Dollar', AUD:'Australian Dollar', INR:'Indian Rupee', KRW:'South Korean Won', AED:'UAE Dirham', UZS:'Uzbekistani Som', TJS:'Tajikistani Somoni', TMT:'Turkmenistani Manat', AZN:'Azerbaijani Manat', AMD:'Armenian Dram', GEL:'Georgian Lari', UAH:'Ukrainian Hryvnia', BYN:'Belarusian Ruble', PLN:'Polish Zloty', CZK:'Czech Koruna', HUF:'Hungarian Forint', RON:'Romanian Leu', BGN:'Bulgarian Lev', SEK:'Swedish Krona', NOK:'Norwegian Krone', DKK:'Danish Krone', ISK:'Icelandic Krona', NZD:'New Zealand Dollar', SGD:'Singapore Dollar', HKD:'Hong Kong Dollar', TWD:'New Taiwan Dollar', THB:'Thai Baht', MYR:'Malaysian Ringgit', IDR:'Indonesian Rupiah', PHP:'Philippine Peso', VND:'Vietnamese Dong', PKR:'Pakistani Rupee', BDT:'Bangladeshi Taka', LKR:'Sri Lankan Rupee', MNT:'Mongolian Tugrik', AFN:'Afghan Afghani', IRR:'Iranian Rial', IQD:'Iraqi Dinar', ILS:'Israeli Shekel', SAR:'Saudi Riyal', QAR:'Qatari Riyal', KWD:'Kuwaiti Dinar', BHD:'Bahraini Dinar', OMR:'Omani Rial', JOD:'Jordanian Dinar', EGP:'Egyptian Pound', MAD:'Moroccan Dirham', ZAR:'South African Rand', NGN:'Nigerian Naira', KES:'Kenyan Shilling', BRL:'Brazilian Real', MXN:'Mexican Peso', ARS:'Argentine Peso', CLP:'Chilean Peso', COP:'Colombian Peso', PEN:'Peruvian Sol', ALL:'Albanian Lek', ANG:'Netherlands Antillean Guilder', AOA:'Angolan Kwanza', AWG:'Aruban Florin', BAM:'Bosnia-Herzegovina Mark', BBD:'Barbadian Dollar', BIF:'Burundian Franc', BMD:'Bermudian Dollar', BND:'Brunei Dollar', BOB:'Bolivian Boliviano', BSD:'Bahamian Dollar', BTN:'Bhutanese Ngultrum', BWP:'Botswana Pula', BZD:'Belize Dollar', CDF:'Congolese Franc', CRC:'Costa Rican Colon', CUP:'Cuban Peso', CVE:'Cape Verdean Escudo', DJF:'Djiboutian Franc', DOP:'Dominican Peso', DZD:'Algerian Dinar', ERN:'Eritrean Nakfa', ETB:'Ethiopian Birr', FJD:'Fijian Dollar', FKP:'Falkland Islands Pound', GHS:'Ghanaian Cedi', GIP:'Gibraltar Pound', GMD:'Gambian Dalasi', GNF:'Guinean Franc', GTQ:'Guatemalan Quetzal', GYD:'Guyanese Dollar', HNL:'Honduran Lempira', HTG:'Haitian Gourde', JMD:'Jamaican Dollar', KHR:'Cambodian Riel', KMF:'Comorian Franc', KYD:'Cayman Islands Dollar', LAK:'Lao Kip', LBP:'Lebanese Pound', LRD:'Liberian Dollar', LSL:'Lesotho Loti', LYD:'Libyan Dinar', MDL:'Moldovan Leu', MGA:'Malagasy Ariary', MKD:'Macedonian Denar', MMK:'Myanmar Kyat', MOP:'Macanese Pataca', MRU:'Mauritanian Ouguiya', MUR:'Mauritian Rupee', MVR:'Maldivian Rufiyaa', MWK:'Malawian Kwacha', MZN:'Mozambican Metical', NAD:'Namibian Dollar', NIO:'Nicaraguan Cordoba', NPR:'Nepalese Rupee', PAB:'Panamanian Balboa', PGK:'Papua New Guinean Kina', PYG:'Paraguayan Guarani', RSD:'Serbian Dinar', RWF:'Rwandan Franc', SBD:'Solomon Islands Dollar', SCR:'Seychellois Rupee', SDG:'Sudanese Pound', SHP:'Saint Helena Pound', SLE:'Sierra Leonean Leone', SOS:'Somali Shilling', SRD:'Surinamese Dollar', SSP:'South Sudanese Pound', STN:'Sao Tome Dobra', SVC:'Salvadoran Colon', SYP:'Syrian Pound', SZL:'Eswatini Lilangeni', TND:'Tunisian Dinar', TOP:'Tongan Paanga', TTD:'Trinidad and Tobago Dollar', TZS:'Tanzanian Shilling', UGX:'Ugandan Shilling', UYU:'Uruguayan Peso', VES:'Venezuelan Bolivar', VUV:'Vanuatu Vatu', WST:'Samoan Tala', XAF:'Central African CFA Franc', XCD:'East Caribbean Dollar', XOF:'West African CFA Franc', XPF:'CFP Franc', YER:'Yemeni Rial', ZMW:'Zambian Kwacha', ZWG:'Zimbabwe Gold' };
const SYMBOLS = { USD:'$', EUR:'€', GBP:'£', JPY:'¥', CNY:'¥', RUB:'₽', INR:'₹', KRW:'₩', TRY:'₺', KGS:'с', KZT:'₸', CHF:'₣', CAD:'$', AUD:'$', AED:'د.إ' };
const HIST_KEY = 'convertly_history', MULTI_KEY = 'convertly_multi', MULTI_MAX = 10;
const $ = id => document.getElementById(id);
let renderMultiAdd = () => {}, pairKey = '', range = '1W', chartSeq = 0, rates = null, history = [], saveTimer;

let multi = ['KGS', 'RUB', 'KZT', 'EUR', 'CNY'];
try { const m = JSON.parse(localStorage.getItem(MULTI_KEY)); if (Array.isArray(m) && m.length) multi = m; } catch (e) {}
try { history = JSON.parse(localStorage.getItem(HIST_KEY)) || []; } catch (e) { history = []; }

const fmt = (n, max = 2) => n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : max });
const sym = c => SYMBOLS[c] || c.slice(0, 1);

function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); }

function setStatus(text, err) {
  $('statusText').textContent = text;
  $('statusBadge').textContent = err ? 'ERROR' : 'LIVE RATES';
  $('statusBadge').classList.toggle('err', !!err);
  $('retryBtn').hidden = !err;
}

function fillSelects() {
  // 15 required currencies first, then all other real fiat currencies A-Z (no crypto / metals / odd codes)
  const keys = Object.keys(NAMES), top = keys.slice(0, 15), others = keys.slice(15).sort();
  const all = top.concat(others).filter(c => rates[c]);
  for (const id of ['from', 'to']) {
    const sel = $(id), keep = sel.value;
    sel.innerHTML = all.map(c => `<option value="${c}">${c} — ${NAMES[c] || c}</option>`).join('');
    sel.value = keep || (id === 'from' ? 'USD' : 'EUR');
  }
  renderMultiAdd = () => { $('multiAdd').innerHTML = '<option value="">+ Add currency</option>' + all.filter(c => !multi.includes(c)).map(c => `<option value="${c}">${c} — ${NAMES[c]}</option>`).join(''); };
  renderMultiAdd();
  $('countCur').textContent = all.length + ' currencies';
}

function parseAmount() {
  const raw = $('amount').value.replace(/[\s,]/g, '');
  if (raw === '') return { err: 'Please enter an amount.' };
  if (!/^-?\d*\.?\d+$/.test(raw)) return { err: 'Enter a valid number.' };
  const v = parseFloat(raw);
  if (v < 0) return { err: 'Amount cannot be negative.' };
  if (v === 0) return { err: 'Amount must be greater than zero.' };
  return { v };
}

function update() {
  const from = $('from').value, to = $('to').value;
  $('fromName').textContent = NAMES[from] || ''; $('toName').textContent = NAMES[to] || '';
  $('fromCoin').textContent = sym(from); $('toCoin').textContent = sym(to);
  for (const [id, c] of [['from', from], ['to', to]]) $(id).parentElement.dataset.code = c;
  if (!rates) return;
  const a = parseAmount();
  $('amountError').textContent = a.err || '';
  const rate = convert(1, from, to, rates);
  $('rateMain').textContent = `1 ${from} = ${fmt(rate, 4)} ${to}`;
  $('rateInverse').textContent = `1 ${to} = ${fmt(1 / rate, 4)} ${from}`;
  if (pairKey !== from + to) { pairKey = from + to; loadChart(); }
  renderMulti(a.err ? null : a.v, from);
  if (a.err) { $('result').textContent = '—'; return; }
  const out = convert(a.v, from, to, rates);
  $('result').textContent = fmt(out);
  // Save to history only after the user stops typing (debounce) — no entry per keystroke
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => addHistory(a.v, from, out, to, rate), 1200);
}

function addHistory(amount, from, out, to, rate) {
  const last = history[0];
  if (last && last.amount === amount && last.from === from && last.to === to) return; // skip duplicates
  history.unshift({ amount, from, out, to, rate });
  history = history.slice(0, 5);
  try { localStorage.setItem(HIST_KEY, JSON.stringify(history)); } catch (e) {}
  renderHistory(); toast('Conversion saved to history');
}

function renderHistory() {
  $('historyList').innerHTML = history.map(h => `<li><div><b>${fmt(h.amount)} ${h.from}</b><small>Rate: 1 ${h.from} = ${fmt(h.rate, 4)} ${h.to}</small></div><span class="out">${fmt(h.out)} ${h.to}</span></li>`).join('');
  $('historyEmpty').hidden = history.length > 0;
  $('clearHistory').hidden = history.length === 0;
}

async function load(force) {
  setStatus('Loading exchange rates…');
  try {
    const d = await fetchRates(force);
    rates = d.rates;
    fillSelects();
    $('updated').textContent = d.date;
    setStatus('Live rates loaded from the currency API');
    update();
    if (force) toast('Rates updated');
  } catch (e) {
    setStatus('Could not load rates: ' + e.message, true);
  }
}

$('amount').addEventListener('input', update);
$('from').addEventListener('change', update);
$('to').addEventListener('change', update);
$('swap').addEventListener('click', () => {
  if (!rates) return;
  const f = $('from').value; $('from').value = $('to').value; $('to').value = f;
  $('swap').classList.toggle('spin'); update(); toast('Currencies swapped');
});
document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
  const a = parseAmount(); const base = a.v || 0;
  $('amount').value = String(base + Number(b.dataset.add)); update();
}));
$('clearHistory').addEventListener('click', () => { history = []; localStorage.removeItem(HIST_KEY); renderHistory(); toast('History cleared'); });
$('retryBtn').addEventListener('click', () => load(true));

renderHistory();
load(false);

// ===== Chart wiring =====
const fmtRate = n => n.toLocaleString('en-US', { maximumFractionDigits: n >= 100 ? 2 : n >= 1 ? 4 : 6 });
async function loadChart() {
  if (!rates) return;
  const from = $('from').value, to = $('to').value, seq = ++chartSeq;
  $('chartTitle').textContent = `${from} to ${to}`;
  $('chartMsg').textContent = 'Loading chart…'; $('chart').innerHTML = '';
  try {
    const pts = await fetchHistory(from, to, range);
    if (seq !== chartSeq) return; // user changed the pair/range meanwhile
    if (pts.length < 2) throw new Error('Not enough history for this pair');
    $('chartMsg').textContent = '';
    drawChart($('chart'), $('chartTip'), pts, fmtRate);
    const v = pts.map(p => p.rate), first = v[0], last = v[v.length - 1], ch = (last - first) / first * 100;
    $('stCur').textContent = fmtRate(last); $('stHigh').textContent = fmtRate(Math.max(...v)); $('stLow').textContent = fmtRate(Math.min(...v));
    $('chartChange').textContent = (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%';
    $('chartChange').classList.toggle('neg', ch < 0);
  } catch (e) {
    if (seq === chartSeq) $('chartMsg').textContent = 'Chart unavailable: ' + e.message;
  }
}
$('rangeTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  range = b.dataset.r;
  document.querySelectorAll('#rangeTabs button').forEach(x => x.classList.toggle('on', x === b));
  loadChart();
});

// ===== Multi-currency view: one amount -> many currencies =====
function renderMulti(amount, from) {
  $('multiNote').textContent = amount === null ? 'Enter a valid amount above.' : `${fmt(amount)} ${from} equals:`;
  $('multiTiles').innerHTML = multi.filter(c => c !== from && rates[c]).map(c => {
    const v = amount === null ? '—' : fmt(convert(amount, from, c, rates));
    return `<div class="tile"><div class="code">${c}</div><div class="nm">${NAMES[c] || c}</div><div class="val">${v}</div><button data-rm="${c}" aria-label="Remove ${c}" title="Remove">×</button></div>`;
  }).join('');
}
function saveMulti() { try { localStorage.setItem(MULTI_KEY, JSON.stringify(multi)); } catch (e) {} renderMultiAdd(); update(); }
$('multiTiles').addEventListener('click', e => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  if (multi.length <= 1) return toast('Keep at least one currency');
  multi = multi.filter(c => c !== b.dataset.rm); saveMulti();
});
$('multiAdd').addEventListener('change', e => {
  const c = e.target.value; e.target.value = ''; if (!c) return;
  if (multi.length >= MULTI_MAX) return toast('Maximum ' + MULTI_MAX + ' currencies');
  multi.push(c); saveMulti(); toast(c + ' added');
});

// ===== Searchable pickers (click or press Enter/Space on the field) =====
[['fromBox', 'from'], ['toBox', 'to'], ['addBox', 'multiAdd']].forEach(([box, sel]) => {
  const el = $(box);
  el.addEventListener('click', () => rates && openPicker(el, $(sel)));
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); rates && openPicker(el, $(sel)); } });
});
