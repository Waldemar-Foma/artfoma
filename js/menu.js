// js/menu.js
const body = document.body;

export function initMenu() {
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const note = document.getElementById('note');
  if (!burger || !menu) return;

  const isOpen = () => body.classList.contains('menu-open');

  function setMenu(open) {
    if (open) {
      const br = burger.getBoundingClientRect();
      menu.style.setProperty('--bx', br.left + br.width / 2 + 'px');
      menu.style.setProperty('--by', br.top + br.height / 2 + 'px');
    }
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    
    if (open) {
      setTimeout(() => {
        if (!isOpen()) return;
        const first = menu.querySelector('a, button');
        first?.focus();
      }, 450);
    } else {
      note?.classList.remove('on');
    }
  }

  burger.addEventListener('click', () => setMenu(!isOpen()));

  let swipeStart = null;
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    if (!isOpen() || !(e.target instanceof Node) || !menu.contains(e.target)) return;
    swipeStart = { x: e.clientX, y: e.clientY, pointerId: e.pointerId, target: e.target };
  }, { passive: true });

  window.addEventListener('pointerup', (e) => {
    if (!swipeStart || e.pointerId !== swipeStart.pointerId) return;
    const start = swipeStart;
    swipeStart = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dy) >= 60 || dx >= -80) return;

    setMenu(false);
    const link = start.target instanceof Element ? start.target.closest('a, button') : null;
    if (link) {
      const suppressSwipeClick = (click) => {
        if (link === click.target || link.contains(click.target)) {
          click.preventDefault();
          click.stopPropagation();
          click.stopImmediatePropagation();
        }
        menu.removeEventListener('click', suppressSwipeClick, true);
      };
      menu.addEventListener('click', suppressSwipeClick, true);
      setTimeout(() => menu.removeEventListener('click', suppressSwipeClick, true), 0);
    }
  }, { passive: true });
  window.addEventListener('pointercancel', () => { swipeStart = null; }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setMenu(false);
      burger.focus();
      return;
    }
    if (e.key === 'Tab' && isOpen()) {
      const focusable = [...menu.querySelectorAll('a[href], button:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover) menu.querySelectorAll('.ml a').forEach((a) => {
    const show = () => {
      if (!note) return;
      const r = a.getBoundingClientRect();
      note.textContent = a.dataset.n || '';
      note.style.left = r.right + 24 + 'px';
      note.style.top = r.top + r.height / 2 + 'px';
      note.classList.add('on');
    };
    const hide = () => note.classList.remove('on');
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(); });
    a.addEventListener('focus', show);
    a.addEventListener('pointerleave', hide);
    a.addEventListener('blur', hide);
  });
}