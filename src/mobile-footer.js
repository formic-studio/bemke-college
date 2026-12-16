import './styles/mobile-footer.css';
import { siteText } from './site-language.js';

export function initMobileFooter(footer, mobile, topLink) {
  const section = footer.querySelector('#brxe-lagemk');
  const socials = footer.querySelector('#brxe-mzdlia');
  const contact = footer.querySelector('#brxe-wjmpzy');
  const phone = contact?.querySelector('a[href^="tel:"]');
  const top = topLink.parentElement;
  const privacy = footer.querySelector('#brxe-wmschf');
  if (!section || !socials || !contact || !phone || !top || !privacy) return;

  const call = document.createElement('a');
  call.className = 'brxe-button btn bg-pink bemke-footer-call';
  call.href = phone.href;
  const callLabel = siteText('Zadzwoń', 'Call');
  call.textContent = callLabel.toUpperCase();
  call.setAttribute('aria-label', `${callLabel} ${phone.textContent.trim()}`);

  const address = document.createElement('address');
  address.textContent = 'Krakowska 4, 34-124 Klecza Dolna';

  // Keep the tab order in sync with the visual order, including after rotation.
  const contactPosition = document.createComment('Footer contact');
  const topPosition = document.createComment('Footer top link');
  contact.before(contactPosition);
  top.before(topPosition);

  const sync = () => {
    section.classList.toggle('bemke-mobile-footer', mobile.matches);
    if (mobile.matches) {
      socials.after(contact, top);
      phone.replaceWith(call);
      privacy.after(address);
    } else {
      contactPosition.after(contact);
      topPosition.after(top);
      call.replaceWith(phone);
      address.remove();
    }
  };

  mobile.addEventListener('change', sync);
  sync();
}
