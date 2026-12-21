// Bricks renders a link and an arrow button. Only WordPress placeholder links
// should become part of the button. Real page links keep their own destination.
export const prepareMenuTrigger = (toggle) => {
  const link = toggle.querySelector(':scope > a');
  const button = toggle.querySelector(':scope > button');

  if (!button || link?.getAttribute('href') !== '#') {
    return link;
  }

  const label = document.createElement('span');
  label.append(...link.childNodes);
  button.type = 'button';
  button.classList.add('college-menu-trigger');
  button.removeAttribute('aria-label');
  button.prepend(label);
  link.remove();

  return button;
};
