document.documentElement.classList.add('js');

const toggle = document.querySelector('.nav-toggle');
const setOpen = open => {
  document.body.classList.toggle('nav-open', open);
  toggle.setAttribute('aria-expanded', String(open));
};

toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
document.querySelectorAll('#site-nav a').forEach(a => a.addEventListener('click', () => setOpen(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

document.getElementById('year').textContent = new Date().getFullYear();
