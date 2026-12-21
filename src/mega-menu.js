import { prepareMenuTrigger } from './menu-trigger.js';

const HEADER_SELECTOR = '#brx-header';
const MENU_BLOCK_SELECTOR = '.nav-menu.brxe-block';
const NAV_LIST_SELECTOR =
  ':scope > .brxe-nav-menu > .bricks-nav-menu-wrapper > .bricks-nav-menu';
const DESKTOP_QUERY = '(min-width: 992px)';
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';

const getDirectChild = (element, selector) =>
  Array.from(element.children).find((child) => child.matches(selector)) ?? null;

const getToggle = (item) => getDirectChild(item, '.brx-submenu-toggle');
const getSubmenu = (item) => getDirectChild(item, 'ul.sub-menu');
const getLink = (item) =>
  getToggle(item)?.querySelector(':scope > a') ?? getDirectChild(item, 'a[href]');
const getButton = (item) =>
  getToggle(item)?.querySelector(':scope > button') ?? null;

const navigateNestedLink = (event) => {
  const link = event.currentTarget;

  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.target === '_blank' ||
    link.hasAttribute('download')
  ) {
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();
  window.location.assign(link.href);
};

const prepareNestedGroups = (submenu) => {
  submenu
    .querySelectorAll('li.menu-item-has-children')
    .forEach((item) => {
      const toggle = getToggle(item);
      const nestedSubmenu = getSubmenu(item);
      const button = getButton(item);

      if (!toggle || !nestedSubmenu) {
        return;
      }

      item.classList.add('college-mega-group');
      item.setAttribute('data-toggle', 'click');

      // This nested level is presented as a static group on desktop. Detach it
      // from Bricks' submenu classes so its delayed positioning/closing logic
      // cannot put an invisible layer back over the IGCSE and A Level links.
      item.classList.remove('menu-item-has-children', 'active', 'open');
      toggle.classList.remove('brx-submenu-toggle', 'icon-right', 'aria-current');
      toggle.classList.add('college-mega-group__heading');
      nestedSubmenu.classList.remove(
        'sub-menu',
        'brx-submenu-hidden',
        'brx-submenu-positioned',
        'brx-submenu-overflow-right',
        'brx-sub-submenu-overflow-right',
      );
      nestedSubmenu.classList.add('college-mega-group__links');
      nestedSubmenu.removeAttribute('aria-hidden');
      nestedSubmenu.removeAttribute('inert');
      nestedSubmenu.style.removeProperty('left');
      nestedSubmenu.style.removeProperty('right');
      nestedSubmenu.style.removeProperty('top');
      nestedSubmenu.style.removeProperty('min-width');
      nestedSubmenu.style.removeProperty('transform');

      // The desktop mega menu presents nested items as an always-visible group.
      // Removing its redundant toggle prevents Bricks' native hover handler from
      // racing the custom top-level menu state. The separate mobile menu keeps
      // its own button and native accordion behaviour.
      button?.remove();

      nestedSubmenu.querySelectorAll(':scope > li').forEach((child) => {
        getLink(child)?.addEventListener('click', navigateNestedLink, true);
      });
    });
};

const setSubmenuFocusable = (submenu, isOpen) => {
  submenu.querySelectorAll(FOCUSABLE_SELECTOR).forEach((element) => {
    if (!element.hasAttribute('data-college-original-tabindex')) {
      element.setAttribute(
        'data-college-original-tabindex',
        element.getAttribute('tabindex') ?? '',
      );
    }

    if (!isOpen) {
      element.setAttribute('tabindex', '-1');
      return;
    }

    const originalTabindex = element.getAttribute('data-college-original-tabindex');

    if (originalTabindex) {
      element.setAttribute('tabindex', originalTabindex);
    } else {
      element.removeAttribute('tabindex');
    }
  });
};

const setItemState = (entry, isOpen) => {
  entry.item.classList.toggle('is-college-menu-item-active', isOpen);
  entry.submenu.classList.toggle('is-college-submenu-open', isOpen);
  entry.submenu.setAttribute('aria-hidden', String(!isOpen));
  entry.submenu.toggleAttribute('inert', !isOpen);
  if (entry.trigger !== entry.button) {
    entry.trigger.setAttribute('aria-expanded', String(isOpen));
  }
  entry.button?.setAttribute('aria-expanded', String(isOpen));
  setSubmenuFocusable(entry.submenu, isOpen);
};

const initHeaderMegaMenu = (header) => {
  if (header.getAttribute('data-college-mega-menu-ready') === '1') {
    return;
  }

  const menuBlock = header.querySelector(MENU_BLOCK_SELECTOR);
  const list = menuBlock?.querySelector(NAV_LIST_SELECTOR);

  if (!menuBlock || !list) {
    return;
  }

  const navigationRow = menuBlock.closest('.padding-global') ?? menuBlock.parentElement;
  const media = window.matchMedia(DESKTOP_QUERY);
  const items = Array.from(list.children).filter((item) => item.matches('li'));
  const entries = items
    .map((item, index) => {
      const toggle = getToggle(item);
      const submenu = getSubmenu(item);
      const button = getButton(item);
      const trigger = toggle && submenu && prepareMenuTrigger(toggle);

      if (!trigger) {
        return null;
      }

      submenu.id ||= `college-desktop-submenu-${index + 1}`;
      trigger.id ||= `college-desktop-menu-trigger-${index + 1}`;
      trigger.setAttribute('aria-controls', submenu.id);
      submenu.setAttribute('aria-labelledby', trigger.id);
      // The desktop panel is controlled here, including hover on the entire row.
      item.setAttribute('data-toggle', 'click');
      submenu.classList.add('college-mega-submenu');
      item.classList.add('college-mega-item');
      prepareNestedGroups(submenu);

      if (button && button !== trigger) {
        button.setAttribute('aria-controls', submenu.id);
        button.setAttribute('aria-hidden', 'true');
        button.setAttribute('tabindex', '-1');
      }

      const entry = { button, item, trigger, submenu, toggle };
      setItemState(entry, false);
      return entry;
    })
    .filter(Boolean);

  if (!entries.length) {
    return;
  }

  let activeEntry = null;
  let closeTimer = 0;
  let openedByHover = false;

  header.setAttribute('data-college-mega-menu-ready', '1');
  navigationRow?.classList.add('bemke-college-navigation-row');

  const close = () => {
    window.clearTimeout(closeTimer);
    if (!activeEntry) {
      return;
    }

    setItemState(activeEntry, false);
    activeEntry = null;
    header.classList.remove('is-college-mega-menu-open');
  };

  const open = (entry, hover = false) => {
    if (!media.matches) {
      return;
    }

    window.clearTimeout(closeTimer);
    openedByHover = hover;
    if (activeEntry === entry) {
      return;
    }

    if (activeEntry) {
      setItemState(activeEntry, false);
    }

    activeEntry = entry;
    entry.submenu.scrollTop = 0;
    header.classList.add('is-college-mega-menu-open');
    setItemState(entry, true);
  };

  const scheduleClose = () => {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (
        activeEntry &&
        (activeEntry.item.matches(':hover') ||
          activeEntry.submenu.contains(document.activeElement))
      ) {
        return;
      }

      close();
    }, 140);
  };

  entries.forEach((entry) => {
    entry.item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') {
        return;
      }

      window.clearTimeout(closeTimer);
      if (activeEntry !== entry) {
        open(entry, true);
      }
    });
    entry.item.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'touch') {
        scheduleClose();
      }
    });

    if (entry.trigger !== entry.button) {
      entry.trigger.addEventListener('focus', () => open(entry));
    }

    // Handle ArrowDown before Bricks moves focus to the next top-level item.
    entry.toggle.addEventListener('keydown', (event) => {
      if (!media.matches || event.key !== 'ArrowDown') {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      open(entry);
      entry.submenu.querySelector('a[href]')?.focus({ preventScroll: true });
    });

    entry.button?.addEventListener('click', (event) => {
      if (!media.matches) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      // The first click after a mouse preview must not immediately hide the links.
      if (activeEntry === entry && !openedByHover) {
        close();
      } else {
        open(entry);
      }
    });
  });

  list.addEventListener('focusin', (event) => {
    if (activeEntry && !activeEntry.item.contains(event.target)) {
      close();
    }
  });

  items
    .filter((item) => !getSubmenu(item))
    .forEach((item) => item.addEventListener('pointerenter', close));

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !activeEntry) {
      return;
    }

    if (activeEntry.item.contains(event.target)) {
      event.preventDefault();
      activeEntry.trigger.focus({ preventScroll: true });
    }

    close();
  });

  list.addEventListener('focusout', (event) => {
    if (!list.contains(event.relatedTarget)) {
      close();
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!list.contains(event.target)) {
      close();
    }
  });

  media.addEventListener('change', close);
};

export const initMegaMenu = () => {
  document.querySelectorAll(HEADER_SELECTOR).forEach(initHeaderMegaMenu);
};
