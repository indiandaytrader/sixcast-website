'use strict';
(() => {
  const input = document.querySelector('#blog-search');
  const cards = [...document.querySelectorAll('#posts .post-card')];
  const buttons = [...document.querySelectorAll('.chip')];
  const count = document.querySelector('#result-count');
  const empty = document.querySelector('#empty');
  let category = 'All';
  function update() {
    const terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const card of cards) {
      const ok = (category === 'All' || card.dataset.categories.split('|').includes(category)) &&
        terms.every(term => card.dataset.search.toLowerCase().includes(term));
      card.hidden = !ok;
      if (ok) total++;
    }
    count.textContent = total + (total === 1 ? ' guide' : ' guides');
    empty.hidden = total !== 0;
  }
  input.addEventListener('input', update);
  for (const button of buttons) button.addEventListener('click', () => {
    category = button.dataset.category;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    update();
  });
})();
