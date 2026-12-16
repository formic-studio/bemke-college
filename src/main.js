import './styles/main.css';
import { initBricksFormA11y } from './bricks-form-a11y.js';
import { initMotionPreference, isReducedMotion } from './motion-preference.js';
import { initAccessibilityMotionSwitch } from './accessibility-motion-switch.js';
import { initDecorativeVideoMotion } from './decorative-video-motion.js';
import { initMobileMenu } from './mobile-menu.js';
import { initMegaMenu } from './mega-menu.js';
import { initOnePageLinks } from './one-page-links.js';
import { initFooter } from './footer.js';
import { initWcagToolbar } from './wcag-toolbar.js';
import { initLanguageSwitcher } from './language-switcher.js';
import { initHistoryTabs } from './history-tabs.js';
import { initResponsiveTables } from './responsive-tables.js';
import { initQaSections } from './qa.js';
import { initWelcomeMessages } from './welcome-message.js';

const scrollExpandImageSelector =
  '.grid-2x1 > .brxe-block + img.brxe-image.img-border';
const scrollHighlightSelector = '.scroll-highlight';
const scrollRevealSelector = '[data-scroll-reveal]:not([data-bemke-hero-text])';
const imageUpSelector = '[img-up]';
const numberCounterSelector = '.number-counter';
const historyTabsSelector = '.tabs-block';
const campusMapSelector = '.map-block > .map-desktop, .map-block > .map-mobile';
const mobileScrollSelector = '.mobile-scroll > .card';
const reverseCardSelector =
  '.reverse-card > .reverse-card__front, .reverse-card > .reverse-card__inner > .reverse-card__front';
const processTimelineSelector =
  '.process-block > .proces-line + .proces-item';
const contactFormSelector = '[data-bemke-contact-form]';
const instagramInfiniteLoopSelector =
  '.infinity-loop-block > .img-wrapper';

const initWhenNearViewport = (selector, init) => {
  const targets = document.querySelectorAll(selector);

  if (!targets.length) {
    return;
  }

  if (!('IntersectionObserver' in window)) {
    init();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      return;
    }

    observer.disconnect();
    init();
  }, { rootMargin: '600px 0px' });

  targets.forEach((target) => observer.observe(target));
};

const initSliderFeature = () => {
  const sliderSelector = '.slider:not(.slider-thinktank) > .slider-wrapper > .slide';

  if (!document.querySelector(sliderSelector)) {
    return;
  }

  initWhenNearViewport('.slider:not(.slider-thinktank)', () => {
    import('./bricks-slider.js').then(({ initBricksSliders }) => {
      initBricksSliders();
    });
  });
};

const initScrollExpandFeature = () => {
  const images = Array.from(document.querySelectorAll(scrollExpandImageSelector));

  if (!images.length) {
    return;
  }

  images.forEach((image) => {
    image.classList.add('img-scroll-expand');

    const frame = document.createElement('div');

    frame.classList.add('brxe-block', 'bemke-scroll-expand-frame');
    image.before(frame);
    frame.append(image);
  });

  initWhenNearViewport('.bemke-scroll-expand-frame', () => {
    import('./scroll-expand-images.js').then(({ initScrollExpandImages }) => {
      initScrollExpandImages();
    });
  });
};

const initScrollHighlightFeature = () => {
  if (!document.querySelector(scrollHighlightSelector)) {
    return;
  }

  initWhenNearViewport(scrollHighlightSelector, () => {
    import('./scroll-highlight.js').then(({ initScrollHighlights }) => {
      initScrollHighlights();
    });
  });
};

const initHeroIntroFeature = () => {
  const root = document.documentElement;
  const content = document.querySelector('body.bricks-is-frontend #brx-content');
  const explicitHeroes = Array.from(content?.querySelectorAll('.section_hero') ?? []);
  const fallbackHero = content?.querySelector(':scope > .brxe-section:has(h1)');
  const heroes = explicitHeroes.length ? explicitHeroes : [fallbackHero].filter(Boolean);
  const groups = [];

  for (const hero of heroes) {
    const heading = hero.querySelector('h1, h2.brxe-heading, h3.brxe-heading');
    if (!heading) continue;

    const elements = Array.from(heading.parentElement.children).filter(
      (element) =>
        element.matches('h1, h2, h3, h4, h5, h6, .brxe-text-basic, .brxe-text, p') &&
        !element.matches('a, button, .btn, .page-info') &&
        element.textContent.trim(),
    );

    elements.forEach((element) => element.setAttribute('data-bemke-hero-text', ''));
    groups.push(elements);
  }

  if (!groups.length || !root.hasAttribute('data-bemke-hero-pending') || isReducedMotion()) {
    root.removeAttribute('data-bemke-hero-pending');
    return;
  }

  import('./hero-intro.js')
    .then(({ revealHeroText }) => revealHeroText(groups))
    .catch(() => root.removeAttribute('data-bemke-hero-pending'));
};

const initScrollRevealFeature = () => {
  if (!document.querySelector(scrollRevealSelector)) {
    return;
  }

  initWhenNearViewport(scrollRevealSelector, () => {
    import('./scroll-reveal.js').then(({ initScrollReveals }) => {
      initScrollReveals();
    });
  });
};

const initImageUpRevealFeature = () => {
  if (!document.querySelector(imageUpSelector)) {
    return;
  }

  initWhenNearViewport(imageUpSelector, () => {
    import('./image-up-reveal.js').then(({ initImageUpReveal }) => {
      initImageUpReveal();
    });
  });
};

const initNumberCounterFeature = () => {
  if (!document.querySelector(numberCounterSelector)) {
    return;
  }

  initWhenNearViewport(numberCounterSelector, () => {
    import('./number-counter.js').then(({ initNumberCounters }) => {
      initNumberCounters();
    });
  });
};

const initHistoryTabsFeature = () => {
  if (!document.querySelector(historyTabsSelector)) {
    return;
  }

  initHistoryTabs();
};

const initCampusMapFeature = () => {
  if (!document.querySelector(campusMapSelector)) {
    return;
  }

  initWhenNearViewport('.map-block', () => {
    import('./campus-map.js').then(({ initCampusMap }) => {
      initCampusMap();
    });
  });
};

const initReverseCardFeature = () => {
  if (!document.querySelector(reverseCardSelector)) {
    return;
  }

  import('./reverse-cards.js').then(({ initReverseCards }) => {
    initReverseCards();
  });
};

const initMobileScrollFeature = () => {
  if (!document.querySelector(mobileScrollSelector)) {
    return;
  }

  import('./mobile-scroll.js').then(({ initMobileScrolls }) => {
    initMobileScrolls();
  });
};

const initPopupFeature = () => {
  if (!document.querySelector('.popup-block')) {
    return;
  }

  import('./popup-modal.js').then(({ initPopupModal }) => {
    initPopupModal();
  });
};

const initProcessTimelineFeature = () => {
  if (!document.querySelector(processTimelineSelector)) {
    return;
  }

  initWhenNearViewport('.process-block', () => {
    import('./process-timeline.js').then(({ initProcessTimelines }) => {
      initProcessTimelines();
    });
  });
};

const initContactFormFeature = () => {
  if (!document.querySelector(contactFormSelector)) {
    return;
  }

  import('./contact-form.js').then(({ initContactForms }) => {
    initContactForms();
  });
};

const initInstagramInfiniteLoopFeature = () => {
  if (!document.querySelector(instagramInfiniteLoopSelector)) {
    return;
  }

  initWhenNearViewport('.infinity-loop-block', () => {
    import('./instagram-infinite-loop.js').then(
      ({ initInstagramInfiniteLoops }) => {
        initInstagramInfiniteLoops();
      },
    );
  });
};

const initAnnouncementBarFeature = () => {
  const bar = document.querySelector('body.bricks-is-frontend :is(#brxe-gycqen, #brxe-xvwfer)');

  if (bar && window.self === window.top) {
    import('./announcement-bar.js').then(({ initAnnouncementBar }) => {
      initAnnouncementBar(bar);
    });
  }
};

const initBemkeCollege = () => {
  document.documentElement.classList.add('bemke-college-js');
  initMotionPreference();
  initAccessibilityMotionSwitch();
  initAnnouncementBarFeature();
  initHeroIntroFeature();
  initDecorativeVideoMotion();
  initBricksFormA11y();
  initSliderFeature();
  initScrollExpandFeature();
  initScrollHighlightFeature();
  initScrollRevealFeature();
  initImageUpRevealFeature();
  initNumberCounterFeature();
  initHistoryTabsFeature();
  initResponsiveTables();
  initQaSections();
  initWelcomeMessages();
  initCampusMapFeature();
  initReverseCardFeature();
  initMobileScrollFeature();
  initPopupFeature();
  initProcessTimelineFeature();
  initContactFormFeature();
  initInstagramInfiniteLoopFeature();
  initWcagToolbar();
  initLanguageSwitcher();
  initMegaMenu();
  initMobileMenu();
  initFooter();
  initOnePageLinks();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBemkeCollege, { once: true });
} else {
  initBemkeCollege();
}
