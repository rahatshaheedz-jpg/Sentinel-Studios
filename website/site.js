// Shared behaviour for the plain pages: loader, scroll word reveal, cycling word, copy button, process ring.
const root = document.documentElement;
root.classList.add('js');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Loader: a 0-100 count with the shield, home page only, once per visit.
const loader = document.querySelector('.loader');
if (loader) {
  if (still || sessionStorage.getItem('seen')) loader.remove();
  else {
    sessionStorage.setItem('seen', '1');
    const n = loader.querySelector('.count');
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min(1, (t - t0) / 1300);
      n.textContent = Math.round(100 * (1 - (1 - p) ** 3));
      if (p < 1) return requestAnimationFrame(tick);
      loader.classList.add('done');
      setTimeout(() => loader.remove(), 800);
    })(t0);
  }
}

// Word reveal: each word goes from dim to white as the line scrolls through the middle of the screen.
const reveals = [...document.querySelectorAll('[data-reveal]')].map((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span> `).join('');
  return el;
});
// Process ring: the circle draws itself as the section scrolls past, and each stage lights up when the line reaches it.
const ring = document.querySelector('.loop');
const progress = (el) => {
  const r = el.getBoundingClientRect();
  return Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height * 0.9 + innerHeight * 0.3)));
};
function onScroll() {
  for (const el of reveals) {
    const words = el.children, lit = progress(el) * words.length;
    for (let i = 0; i < words.length; i++) words[i].classList.toggle('on', i < lit);
  }
  if (ring) {
    const p = still ? 1 : Math.min(1, progress(ring.parentElement) * 1.25);
    ring.style.setProperty('--p', p);
    ring.querySelectorAll('.stage').forEach((s, i) => s.classList.toggle('on', p >= i / 4 + 0.02));
  }
}
if (reveals.length || ring) {
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
}

// Cycling word: rotates through the list in data-cycle.
for (const el of document.querySelectorAll('[data-cycle]')) {
  const words = el.dataset.cycle.split(',');
  let i = 0;
  if (!still) setInterval(() => {
    el.classList.add('out');
    setTimeout(() => { el.textContent = words[i = (i + 1) % words.length]; el.classList.remove('out'); }, 300);
  }, 2200);
}

// Copy button: copies data-copy and says so for two seconds.
for (const b of document.querySelectorAll('[data-copy]')) {
  b.onclick = async () => {
    await navigator.clipboard.writeText(b.dataset.copy);
    b.textContent = 'Copied';
    setTimeout(() => (b.textContent = 'Copy'), 2000);
  };
}
