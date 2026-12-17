(() => {
  const HEADER_MAX_Y = 110; // px: top bar only

  // Header controls we keep. A wrapper is only hidden if it holds none of these.
  const KEEP = [
    '[aria-label="Settings menu"]',
    '[aria-label="View switcher"]',
    'a[aria-label="Google apps"]',
    'a[aria-label^="Google Account"]',
    'button[aria-label="Search"]',
  ].join(',');

  const inHeader = (el) => el.getBoundingClientRect().top < HEADER_MAX_Y;

  // Hide an element and the empty wrappers around it (they hold the margins that cause gaps).
  function hideWithWrappers(el) {
    let target = el;
    while (target.parentElement && target.parentElement.tagName !== 'HEADER') {
      const p = target.parentElement;
      if (p.querySelector(KEEP)) break;
      target = p;
    }
    target.classList.add('gcd-hide');
  }

  function hideHeaderItems() {
    // Help "?" button, Upgrade button, Calendar/Tasks toggle.
    const sel = [
      'button[aria-label="Support"]',
      'button[aria-label="Switch to Tasks"]',
      'button[aria-label="Switch to Calendar"]',
      'button[aria-label="Upgrade"]',
    ].join(',');
    document.querySelectorAll(sel).forEach((el) => {
      if (inHeader(el) && !el.closest('.gcd-hide')) hideWithWrappers(el);
    });
    // Fallback: any header button whose text is "Upgrade".
    document.querySelectorAll('a, button, [role="button"]').forEach((el) => {
      if (el.closest('.gcd-hide') || !inHeader(el)) return;
      if (el.textContent.trim().toLowerCase() === 'upgrade') hideWithWrappers(el);
    });
  }

  // Hide the narrow coloured stripe at the left edge of each event chip (nested 1-2 levels deep).
  function hideStripes() {
    document.querySelectorAll('[data-eventchip]').forEach((chip) => {
      const c = chip.getBoundingClientRect();
      if (!c.width || !c.height) return;
      chip.querySelectorAll('div').forEach((el) => {
        if (el.classList.contains('gcd-hide')) return;
        const r = el.getBoundingClientRect();
        const atLeft = Math.abs(r.left - c.left) <= 2;
        if (atLeft && r.width > 0 && r.width <= 8 && r.height >= c.height * 0.5 && !el.textContent.trim()) {
          el.classList.add('gcd-hide');
        }
      });
    });
  }

  let queued = false;
  function run() {
    queued = false;
    hideHeaderItems();
    hideStripes();
  }
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(run);
  };

  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  schedule();
})();
