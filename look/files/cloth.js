// Names what is under the pointer, and lets the key pick out one kind.
const map = document.querySelector('.cloth-map'), now = document.querySelector('.now');
map.addEventListener('pointerover', (e) => {
  const a = e.target.closest('a'); if (!a) { now.textContent = ''; return; }
  now.textContent = a.dataset.c ? `${a.dataset.n}: ${a.dataset.c} ${a.dataset.c === '1' ? 'entry' : 'entries'}` : a.dataset.n;
});
map.addEventListener('pointerleave', () => { now.textContent = ''; });
for (const k of document.querySelectorAll('.key a')) {
  const on = () => { map.dataset.only = k.dataset.k; }, off = () => { delete map.dataset.only; };
  k.addEventListener('pointerenter', on); k.addEventListener('pointerleave', off); k.addEventListener('focus', on); k.addEventListener('blur', off);
}
