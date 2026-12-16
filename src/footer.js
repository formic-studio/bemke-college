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

  const topLink = footer.querySelector('#brxe-jkdhpf a.brxe-text-link');
  if (!topLink) return;
  prepareTopLink(topLink);

  const hub = footer.querySelector('#brxe-axvxbk a[href="www.bemke.pl"]');
  if (hub) hub.href = 'https://bemke.pl/';

  // Keep any translations entered in Bricks after the template was copied.
  if (!isEnglishPage()) {
    const translations = [
      [topLink, 'To the top', 'Do góry'],
      [footer.querySelector('#brxe-xklaii'), 'We are part of Bemke Hub', 'Jesteśmy częścią Hubu Edukacyjnego Bemke'],
      [footer.querySelector('#brxe-hgwlms'), 'Project Director', 'Dyrektorka projektu'],
    ];
    translations.forEach(([element, english, polish]) => {
      if (element?.textContent.trim() === english) element.textContent = polish;
    });
  }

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
      initMobileFooter(footer, mobile, topLink);
    });
  };

  if (mobile.matches) {
    loadMobileFooter();
  } else {
    mobile.addEventListener('change', loadMobileFooter, { once: true });
  }
}
