(() => {
  const HEADER_MAX_Y = 110; // px: top bar only

  const inHeader = (el) => el.getBoundingClientRect().top < HEADER_MAX_Y;

  function hideUpgrade() {
    document.querySelectorAll('a, button, [role="button"]').forEach((el) => {
      if (el.classList.contains('gcd-hide') || !inHeader(el)) return;
      if (el.textContent.trim().toLowerCase() === 'upgrade') el.classList.add('gcd-hide');
    });
  }

  function hideHelp() {
    document.querySelectorAll('[aria-label="Support"], [aria-label="Help"]').forEach((el) => {
      if (inHeader(el)) el.classList.add('gcd-hide');
    });
  }

  // Hide the Calendar/Tasks toggle pair at the top right.
  function hideTasksToggle() {
    const tasks = [...document.querySelectorAll('[aria-label="Tasks"], [aria-label="Switch to Tasks"]')]
      .find((el) => inHeader(el));
    if (!tasks) return;
    let target = tasks;
    // climb to the group that holds both toggle buttons, stop before it holds other header items
    while (target.parentElement && target.parentElement !== document.body) {
      const p = target.parentElement;
      const buttons = p.querySelectorAll('button, [role="button"], a');
      if (buttons.length > 2 || !inHeader(p)) break;
      target = p;
    }
    target.classList.add('gcd-hide');
  }

  // Hide the narrow coloured stripe at the left edge of each event chip.
  function hideStripes() {
    document.querySelectorAll('[data-eventchip]').forEach((chip) => {
      if (chip.dataset.gcdDone === String(chip.children.length)) return;
      const c = chip.getBoundingClientRect();
      if (!c.width || !c.height) return;
      chip.querySelectorAll(':scope > *').forEach((child) => {
        const r = child.getBoundingClientRect();
        const atLeft = Math.abs(r.left - c.left) <= 2;
        if (atLeft && r.width > 0 && r.width <= 8 && r.height >= c.height * 0.5) {
          child.classList.add('gcd-hide');
        }
      });
      chip.dataset.gcdDone = String(chip.children.length);
    });
  }

  let queued = false;
  function run() {
    queued = false;
    hideUpgrade();
    hideHelp();
    hideTasksToggle();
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
