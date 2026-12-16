import { isEnglishPage } from './site-language.js';

function prepareTopLink(link) {
  link.setAttribute('href', '#brx-header');
  link.removeAttribute('data-brx-anchor');
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    // Continue keyboard navigation from the header instead of the footer.
    const header = document.querySelector('#brx-header');
    if (!header) return;

    if (!header.hasAttribute('tabindex')) {
      header.tabIndex = -1;
      header.addEventListener('blur', () => header.removeAttribute('tabindex'), { once: true });
    }
    header.focus({ preventScroll: true });
  });
}

export function initFooter() {
  const footer = document.querySelector('body.bricks-is-frontend #brx-footer');
  if (!footer || window.self !== window.top) return;

  const topLink = footer.querySelector('a#brxe-biebnt');
  if (topLink) prepareTopLink(topLink);
  if (!topLink || !isEnglishPage()) return;

  const hub = footer.querySelector('a#brxe-ckrqrr[href="www.bemke.pl"]');
  if (hub) hub.href = 'https://bemke.pl/';

  const socialLabels = {
    'brxe-wezzjv': 'Instagram',
    'brxe-cqzcxr': 'LinkedIn',
    'brxe-kilzyo': 'Facebook',
  };
  footer.querySelectorAll('a.social-link:not([aria-label])').forEach((link) => {
    if (socialLabels[link.id]) link.setAttribute('aria-label', socialLabels[link.id]);
  });

  const mobile = window.matchMedia('(max-width: 767px)');
  const loadMobileFooter = () => {
    import('./mobile-footer.js').then(({ initMobileFooter }) => {
      initMobileFooter(footer, mobile);
    });
  };

  if (mobile.matches) {
    loadMobileFooter();
  } else {
    mobile.addEventListener('change', loadMobileFooter, { once: true });
  }
}
