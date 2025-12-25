// Cart functionality
class CartDrawer {
  constructor() {
    this.drawer = document.getElementById('cart-drawer');
    if (!this.drawer) return;

    this.bindEvents();
  }

  bindEvents() {
    document.querySelectorAll('[data-cart-drawer-close]').forEach(btn => {
      btn.addEventListener('click', () => this.close());
    });

    document.querySelectorAll('.header__cart-link').forEach(link => {
      link.addEventListener('click', (e) => {
        if (document.body.classList.contains('cart-drawer-enabled')) {
          e.preventDefault();
          this.open();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.drawer.getAttribute('aria-hidden') === 'false') {
        this.close();
      }
    });
  }

  open() {
    this.drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  async updateQuantity(line, quantity) {
    try {
      const response = await fetch(window.routes.cart_change_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ line, quantity })
      });

      const cart = await response.json();
      this.updateCartUI(cart);
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  }

  updateCartUI(cart) {
    document.querySelectorAll('.header__cart-count').forEach(el => {
      el.textContent = cart.item_count;
    });

    const subtotal = document.getElementById('cart-drawer-subtotal');
    if (subtotal) {
      subtotal.textContent = this.formatMoney(cart.total_price);
    }
  }

  formatMoney(cents) {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD'
    });
  }
}

// Product form
class ProductForm {
  constructor(form) {
    this.form = form;
    if (!this.form) return;

    this.form.addEventListener('submit', this.onSubmit.bind(this));
  }

  async onSubmit(e) {
    e.preventDefault();

    const submitButton = this.form.querySelector('[type="submit"]');
    submitButton.disabled = true;

    try {
      const formData = new FormData(this.form);

      const response = await fetch(window.routes.cart_add_url, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.status === 422) {
        throw new Error(result.description);
      }

      const cartDrawer = new CartDrawer();
      cartDrawer.open();

      this.updateCartCount();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert(error.message || window.cartStrings.error);
    } finally {
      submitButton.disabled = false;
    }
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();

      document.querySelectorAll('.header__cart-count').forEach(el => {
        el.textContent = cart.item_count;
      });
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  }
}

// Mobile menu
class MobileMenu {
  constructor() {
    this.toggle = document.querySelector('.header__mobile-toggle');
    this.nav = document.querySelector('.header__nav');

    if (!this.toggle || !this.nav) return;

    this.toggle.addEventListener('click', () => this.toggleMenu());
  }

  toggleMenu() {
    this.nav.classList.toggle('is-open');
    this.toggle.setAttribute('aria-expanded',
      this.nav.classList.contains('is-open')
    );
  }
}

// Header dropdowns
class HeaderDropdowns {
  constructor() {
    document.querySelectorAll('.header__dropdown').forEach(dropdown => {
      const summary = dropdown.querySelector('summary');

      dropdown.addEventListener('toggle', () => {
        if (dropdown.open) {
          this.closeOthers(dropdown);
        }
      });

      document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && dropdown.open) {
          dropdown.open = false;
        }
      });
    });
  }

  closeOthers(current) {
    document.querySelectorAll('.header__dropdown[open]').forEach(dropdown => {
      if (dropdown !== current) {
        dropdown.open = false;
      }
    });
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new CartDrawer();
  new MobileMenu();
  new HeaderDropdowns();

  document.querySelectorAll('.product__form').forEach(form => {
    new ProductForm(form);
  });

  // Enable cart drawer if setting is enabled
  if (document.getElementById('cart-drawer')) {
    document.body.classList.add('cart-drawer-enabled');
  }
});
