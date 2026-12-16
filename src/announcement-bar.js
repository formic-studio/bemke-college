import { isReducedMotion, MOTION_CHANGE_EVENT } from './motion-preference.js';
import { siteText } from './site-language.js';

const SPEED_PX_PER_SECOND = 40;

function copyGroup(group) {
  const copy = group.cloneNode(true);
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('[id]').forEach((item) => item.removeAttribute('id'));
  copy.querySelectorAll('.bricks-lazy-hidden').forEach((item) => {
    item.classList.remove('bricks-lazy-hidden');
  });
  return copy;
}

export function initAnnouncementBar(bar) {
  if (!bar.textContent.trim() || bar.querySelector('.bemke-announcement-track')) {
    return;
  }

  const track = document.createElement('div');
  const group = document.createElement('div');
  track.className = 'bemke-announcement-track';
  group.className = 'bemke-announcement-group';
  group.append(...bar.children);
  track.append(group);
  bar.append(track);
  bar.setAttribute('aria-label', siteText('Ogłoszenia', 'Announcements'));

  // Repeat the Bricks separator between the last and first messages, too.
  const separator = group.querySelector(':scope > .dot')?.cloneNode(false);
  separator?.removeAttribute('id');
  separator?.classList.remove('bricks-lazy-hidden');

  let animation;
  let distance = 0;

  const measure = () => {
    const firstCopy = group.nextElementSibling;
    if (!firstCopy) return;

    // Measure the actual gap and fractional font metrics, including after a font swap.
    const width = firstCopy.getBoundingClientRect().left - group.getBoundingClientRect().left;
    if (width <= 0 || !bar.clientWidth) return;

    const count = 1 + Math.ceil(bar.clientWidth / width);
    while (track.childElementCount < count) track.append(copyGroup(group));
    while (track.childElementCount > count) track.lastElementChild.remove();

    if (Math.abs(width - distance) < 0.01) return;

    const progress = animation?.effect.getComputedTiming().progress ?? 0;
    animation?.cancel();
    distance = width;
    const duration = (distance / SPEED_PX_PER_SECOND) * 1000;
    animation = track.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(-${distance}px)` }],
      { duration, iterations: Infinity, easing: 'linear' },
    );
    animation.currentTime = progress * duration;
  };

  const syncMotion = () => {
    const moving = !isReducedMotion() && typeof track.animate === 'function';
    bar.classList.toggle('bemke-announcement-moving', moving);

    if (!moving) {
      animation?.cancel();
      animation = undefined;
      distance = 0;
      track.replaceChildren(group);
      separator?.remove();
      bar.tabIndex = 0;
      return;
    }

    bar.removeAttribute('tabindex');
    bar.scrollLeft = 0;
    if (separator && !group.querySelector(':scope > .dot:is(:first-child, :last-child)')) {
      group.append(separator);
    }
    if (!group.nextElementSibling) track.append(copyGroup(group));
    measure();
  };

  bar.addEventListener('keydown', (event) => {
    if (animation || event.target !== bar || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    bar.scrollLeft += (event.key === 'ArrowRight' ? 1 : -1) * bar.clientWidth / 2;
  });

  syncMotion();
  document.addEventListener(MOTION_CHANGE_EVENT, syncMotion);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(group);
  } else {
    window.addEventListener('resize', measure, { passive: true });
    document.fonts?.ready.then(measure);
  }
}
