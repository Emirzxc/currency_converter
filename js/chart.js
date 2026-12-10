// ===== Chart: hand-written SVG line chart with min/max markers and hover tooltip =====
function drawChart(svg, tip, points, fmtRate) {
  const W = 520, H = 244, L = 14, R = 14, T = 30, B = 44;
  const vals = points.map(p => p.rate);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = (max - min) || max * 0.01 || 1;
  const x = i => L + (points.length === 1 ? 0 : i * (W - L - R) / (points.length - 1));
  const y = v => T + (max - v) / span * (H - T - B);
  const iMin = vals.indexOf(min), iMax = vals.indexOf(max);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.rate).toFixed(1)}`).join('');
  const area = `${line}L${x(points.length - 1)},${H - B}L${x(0)},${H - B}Z`;
  const marker = (i, label, below) => {
    const px = x(i), py = y(vals[i]);
    const anchor = px < 70 ? 'start' : px > W - 70 ? 'end' : 'middle';
    return `<circle cx="${px}" cy="${py}" r="5" fill="#fff" stroke="#2563ff" stroke-width="2.5"/>` +
      `<text x="${px}" y="${below ? py + 17 : py - 11}" text-anchor="${anchor}" font-size="11" font-weight="600" fill="#1e4fd8">${label} ${fmtRate(vals[i])}</text>`;
  };
  const dates = [0, Math.floor((points.length - 1) / 2), points.length - 1];
  svg.innerHTML =
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563ff" stop-opacity=".22"/><stop offset="1" stop-color="#2563ff" stop-opacity="0"/></linearGradient></defs>` +
    `<path d="${area}" fill="url(#g)"/><path d="${line}" fill="none" stroke="#2563ff" stroke-width="2.5" stroke-linejoin="round"/>` +
    (iMin === iMax ? '' : marker(iMin, 'Low', true)) + marker(iMax, 'High', false) +
    dates.map((d, k) => `<text x="${x(d)}" y="${H - 10}" font-size="10" fill="#6b7694" text-anchor="${k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}">${points[d].date}</text>`).join('') +
    `<line id="hv" y1="${T - 8}" y2="${H - B}" stroke="#9db6ff" stroke-dasharray="4" visibility="hidden"/><circle id="hd" r="5" fill="#2563ff" visibility="hidden"/>`;
  // Hover: find the nearest point to the cursor and show a tooltip
  const hv = svg.querySelector('#hv'), hd = svg.querySelector('#hd');
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width * W;
    let i = Math.round((px - L) / ((W - L - R) / (points.length - 1 || 1)));
    i = Math.max(0, Math.min(points.length - 1, i));
    hv.setAttribute('x1', x(i)); hv.setAttribute('x2', x(i)); hv.setAttribute('visibility', 'visible');
    hd.setAttribute('cx', x(i)); hd.setAttribute('cy', y(vals[i])); hd.setAttribute('visibility', 'visible');
    tip.hidden = false; tip.innerHTML = `<b>${fmtRate(vals[i])}</b><br>${points[i].date}`;
    tip.style.left = Math.min(Math.max(x(i) / W * r.width, 40), r.width - 40) + 'px';
  };
  svg.onpointerleave = () => { hv.setAttribute('visibility', 'hidden'); hd.setAttribute('visibility', 'hidden'); tip.hidden = true; };
}
