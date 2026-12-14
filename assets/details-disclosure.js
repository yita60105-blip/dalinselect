class DetailsDisclosure extends HTMLElement {
  constructor() {
    super();
    this.mainDetailsToggle = this.querySelector('details');
    this.content = this.mainDetailsToggle.querySelector('summary').nextElementSibling;

    this.mainDetailsToggle.addEventListener('focusout', this.onFocusOut.bind(this));
    this.mainDetailsToggle.addEventListener('toggle', this.onToggle.bind(this));
  }

  onFocusOut() {
    setTimeout(() => {
      if (!this.contains(document.activeElement)) this.close();
    });
  }

  onToggle() {
    if (!this.animations) this.animations = this.content.getAnimations();

    if (this.mainDetailsToggle.hasAttribute('open')) {
      this.animations.forEach((animation) => animation.play());
    } else {
      this.animations.forEach((animation) => animation.cancel());
    }
  }

  close() {
    this.mainDetailsToggle.removeAttribute('open');
    this.mainDetailsToggle.querySelector('summary').setAttribute('aria-expanded', false);
  }
}

customElements.define('details-disclosure', DetailsDisclosure);

class HeaderMenu extends DetailsDisclosure {
  constructor() {
    super();
    this.header = document.querySelector('.header-wrapper');
    this.desktopHover = window.matchMedia('(min-width: 990px) and (hover: hover) and (pointer: fine)');
    this.hoverOpened = false;
    const summary = this.mainDetailsToggle.querySelector('summary');

    this.addEventListener('pointerenter', (event) => {
      if (!this.desktopHover.matches || event.pointerType !== 'mouse' || this.mainDetailsToggle.open) return;
      this.closest('.header__inline-menu')?.querySelectorAll('header-menu').forEach((menu) => {
        if (menu !== this) menu.close();
      });
      this.hoverOpened = true;
      this.mainDetailsToggle.open = true;
      summary.setAttribute('aria-expanded', 'true');
    });

    this.addEventListener('pointerleave', () => {
      if (this.desktopHover.matches && this.hoverOpened) this.close();
    });

    summary.addEventListener('click', (event) => {
      if (event.target.closest('a[href]')) return;
      if (!this.desktopHover.matches || !this.hoverOpened || !this.mainDetailsToggle.open) return;
      event.preventDefault();
      this.hoverOpened = false;
      summary.setAttribute('aria-expanded', 'true');
    });
  }

  close() {
    this.hoverOpened = false;
    super.close();
  }

  onToggle() {
    if (!this.header) return;
    this.header.preventHide = this.mainDetailsToggle.open;

    if (document.documentElement.style.getPropertyValue('--header-bottom-position-desktop') !== '') return;
    document.documentElement.style.setProperty(
      '--header-bottom-position-desktop',
      `${Math.floor(this.header.getBoundingClientRect().bottom)}px`
    );
  }
}

customElements.define('header-menu', HeaderMenu);
