// ===== Searchable currency picker =====
// Works on top of a hidden <select>: it reads the options, lets the user search them,
// then writes the chosen value back to the <select> and fires its "change" event.
(function () {
  let panel, input, list, current = null, items = [], active = 0;

  function build() {
    panel = document.createElement('div');
    panel.className = 'picker'; panel.hidden = true;
    panel.innerHTML = '<input type="text" placeholder="Search currency (e.g. KGS or Som)" aria-label="Search currency" autocomplete="off"><ul role="listbox"></ul>';
    document.body.appendChild(panel);
    input = panel.querySelector('input'); list = panel.querySelector('ul');
    input.addEventListener('input', render);
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (items[active]) pick(items[active].value); }
    });
    list.addEventListener('click', e => { const li = e.target.closest('li[data-v]'); if (li) pick(li.dataset.v); });
    document.addEventListener('mousedown', e => { if (!panel.hidden && !panel.contains(e.target) && !(current && current.anchor.contains(e.target))) close(); });
    window.addEventListener('resize', close);
  }

  function render() {
    const q = input.value.trim().toLowerCase();
    const all = [...current.select.options].filter(o => o.value).map(o => ({ value: o.value, name: o.textContent.split(' — ')[1] || '' }));
    items = all.filter(o => !q || o.value.toLowerCase().includes(q) || o.name.toLowerCase().includes(q));
    // codes that START with the query go first
    items.sort((a, b) => (b.value.toLowerCase().startsWith(q) ? 1 : 0) - (a.value.toLowerCase().startsWith(q) ? 1 : 0));
    active = Math.max(0, items.findIndex(o => o.value === current.select.value));
    if (q) active = 0;
    list.innerHTML = items.length
      ? items.map((o, i) => `<li role="option" data-v="${o.value}" class="${i === active ? 'on' : ''}"><b>${o.value}</b><span>${o.name}</span></li>`).join('')
      : '<li class="none">No currencies found</li>';
    scrollToActive();
  }
  function move(d) { if (!items.length) return; active = (active + d + items.length) % items.length; list.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === active)); scrollToActive(); }
  function scrollToActive() { const li = list.querySelector('li.on'); if (li) li.scrollIntoView({ block: 'nearest' }); }

  function pick(v) {
    const sel = current.select; close();
    sel.value = v; sel.dispatchEvent(new Event('change'));
  }
  function close() { if (panel) panel.hidden = true; current = null; }

  window.openPicker = function (anchor, select) {
    if (!panel) build();
    if (current && current.anchor === anchor) return close(); // second click closes
    current = { anchor, select };
    const r = anchor.getBoundingClientRect(), w = Math.min(Math.max(r.width, 300), window.innerWidth - 24);
    panel.style.width = w + 'px';
    panel.style.left = Math.max(12, Math.min(r.left + scrollX, scrollX + innerWidth - w - 12)) + 'px';
    panel.style.top = (r.bottom + scrollY + 6) + 'px';
    input.value = ''; panel.hidden = false; render(); input.focus();
  };
})();
