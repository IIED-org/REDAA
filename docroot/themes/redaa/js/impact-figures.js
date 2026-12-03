/**
 * @file
 * Counts each impact figure up from zero as it scrolls into view.
 *
 * The real number is already in the page, so without JavaScript, or for
 * people who prefer reduced motion, the final figure simply shows.
 */
((Drupal, once) => {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const format = new Intl.NumberFormat('en-GB');
  const duration = 1500;

  function countUp(el) {
    const target = parseInt(el.dataset.count, 10);
    const output = el.querySelector('.impact-figure__count');
    if (!output || Number.isNaN(target)) {
      return;
    }
    let start = null;
    function step(time) {
      if (start === null) {
        start = time;
      }
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      output.textContent = format.format(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }
    window.requestAnimationFrame(step);
  }

  Drupal.behaviors.redaaImpactFigures = {
    attach(context) {
      if (reduceMotion || !('IntersectionObserver' in window)) {
        return;
      }
      const counters = once('impact-count', '.impact-figure__number[data-count]', context);
      if (!counters.length) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              observer.unobserve(entry.target);
              countUp(entry.target);
            }
          });
        },
        { threshold: 0.6 },
      );
      counters.forEach((counter) => {
        // Only reset figures that are still out of view, so nothing visible
        // jumps back to zero.
        const rect = counter.getBoundingClientRect();
        if (rect.top > window.innerHeight) {
          const output = counter.querySelector('.impact-figure__count');
          if (output) {
            output.textContent = '0';
          }
          observer.observe(counter);
        }
      });
    },
  };
})(Drupal, once);
