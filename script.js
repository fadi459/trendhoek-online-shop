const config = window.TRENDHOEK_CONFIG || {};
const product = config.product || {};

const currencyFormatter = new Intl.NumberFormat('nl-BE', {
  style: 'currency',
  currency: product.currency || 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const formatPrice = value => currencyFormatter.format(value);
const hasValidPrice = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;

const productTitle = document.querySelector('#product-title');
const yearNode = document.querySelector('#year');
const addButton = document.querySelector('.add-button');
const buttonLabel = document.querySelector('#button-label');
const priceLabel = document.querySelector('#product-price-label');
const normalPrice = document.querySelector('#product-price-normal');
const priceNote = document.querySelector('#product-price-note');
const purchaseNote = document.querySelector('#purchase-note');
const qtyDecrease = document.querySelector('#qty-decrease');
const qtyIncrease = document.querySelector('#qty-increase');
const qtyValue = document.querySelector('#qty-value');
const quantityControls = document.querySelector('.quantity');
const cartCount = document.querySelector('#cart-count');
const cartTotal = document.querySelector('#cart-total');
const cartDiscountNote = document.querySelector('#cart-discount-note');
const checkoutButton = document.querySelector('#checkout-button');

if (productTitle && product.name) {
  productTitle.textContent = product.name;
}

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

const hasDirectPaymentUrl = typeof product.paymentUrl === 'string'
  && /^https?:\/\//i.test(product.paymentUrl);

const liveEnabled = product.enabled === true && hasValidPrice(product.price);
const hasCheckoutFallback = typeof product.checkoutUrl === 'string' && product.checkoutUrl.length > 0;
const canCheckout = hasDirectPaymentUrl || hasCheckoutFallback;
const canSellDirect = liveEnabled;

const quantityMin = Number.isInteger(product.quantityMin) ? product.quantityMin : 1;
const quantityMax = Number.isInteger(product.quantityMax) ? product.quantityMax : 10;
const cartMax = Number.isInteger(product.cartMax) ? product.cartMax : 99;

const discountRule = product.discountRule || {};
const discountThreshold = Number.isInteger(discountRule.threshold) ? discountRule.threshold : 2;
const discountType = typeof discountRule.type === 'string' ? discountRule.type : 'amount_per_step';
const discountAppliesEvery = Number.isInteger(discountRule.appliesEvery) ? discountRule.appliesEvery : 2;
const discountAmountPerStep = typeof discountRule.amountPerStep === 'number' ? discountRule.amountPerStep : 2;
const discountPercentage = typeof discountRule.percentage === 'number' ? discountRule.percentage : 5;

let selectedQty = quantityMin;
let cartQty = 0;

const calculateDiscount = qty => {
  if (qty < discountThreshold) {
    return 0;
  }

  if (discountType === 'percentage') {
    const subtotal = qty * product.price;
    return subtotal * (discountPercentage / 100);
  }

  if (discountAmountPerStep <= 0 || discountAppliesEvery <= 0) {
    return 0;
  }

  const steps = Math.floor(qty / discountAppliesEvery);
  return steps * discountAmountPerStep;
};

const calculateCartTotals = qty => {
  const subtotal = qty * product.price;
  const discount = calculateDiscount(qty);
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total };
};

const updateQtyView = () => {
  if (qtyValue) {
    qtyValue.textContent = String(selectedQty);
  }
  if (qtyDecrease) {
    qtyDecrease.disabled = selectedQty <= quantityMin;
  }
  if (qtyIncrease) {
    qtyIncrease.disabled = selectedQty >= quantityMax;
  }
};

const updateCartView = () => {
  const totals = calculateCartTotals(cartQty);

  if (cartCount) {
    cartCount.textContent = String(cartQty);
  }

  if (cartTotal) {
    cartTotal.textContent = formatPrice(totals.total);
  }

  if (cartDiscountNote) {
    if (cartQty > 0 && totals.discount > 0) {
      cartDiscountNote.textContent = `Korting toegepast: -${formatPrice(totals.discount)} (${discountType === 'percentage' ? `${discountPercentage}%` : 'actie'}).`;
    } else {
      cartDiscountNote.textContent = discountRule.label || 'Kies op Stripe opnieuw hetzelfde aantal en controleer het eindtotaal.';
    }
  }

  if (checkoutButton) {
    checkoutButton.disabled = !(liveEnabled && canCheckout && cartQty > 0);
  }
};

if (quantityControls && quantityMax <= quantityMin) {
  quantityControls.hidden = true;
}

if (addButton) {
  addButton.disabled = !canSellDirect;
}

if (buttonLabel) {
  buttonLabel.textContent = canSellDirect
    ? (product.ctaEnabled || 'In winkelmand')
    : (liveEnabled ? 'Betaallink ontbreekt' : (product.ctaDisabled || 'Nog niet te koop'));
}

if (priceLabel) {
  priceLabel.textContent = liveEnabled
    ? formatPrice(product.price)
    : (product.pendingPriceLabel || 'Prijs volgt');
}

if (priceNote) {
  priceNote.textContent = liveEnabled
    ? (product.livePriceNote || 'Incl. btw · verzendinfo bij checkout')
    : (product.pendingPriceNote || 'Prijs wordt bevestigd');
}

if (normalPrice) {
  const canShowComparePrice = liveEnabled
    && hasValidPrice(product.compareAtPrice)
    && product.compareAtPrice > product.price;

  normalPrice.hidden = !canShowComparePrice;
  normalPrice.textContent = canShowComparePrice ? formatPrice(product.compareAtPrice) : '';
}

if (purchaseNote) {
  purchaseNote.textContent = canSellDirect
    ? (product.livePurchaseNote || 'Voorraad en levertijd worden tijdens checkout bevestigd.')
    : (liveEnabled
      ? (product.paymentRequiredNote || 'Direct betalen is nog niet geconfigureerd.')
      : 'Bestellen en betalen is nog niet mogelijk. De AliExpress-vermelding is geen Trendhoek-verkoopprijs.');
}

if (qtyDecrease) {
  qtyDecrease.addEventListener('click', () => {
    selectedQty = Math.max(quantityMin, selectedQty - 1);
    updateQtyView();
  });
}

if (qtyIncrease) {
  qtyIncrease.addEventListener('click', () => {
    selectedQty = Math.min(quantityMax, selectedQty + 1);
    updateQtyView();
  });
}

if (addButton && canSellDirect) {
  addButton.addEventListener('click', () => {
    cartQty = Math.min(cartMax, cartQty + selectedQty);
    updateCartView();
  });
}

if (checkoutButton) {
  checkoutButton.addEventListener('click', () => {
    if (!liveEnabled || cartQty <= 0) {
      return;
    }

    const totals = calculateCartTotals(cartQty);

    if (hasDirectPaymentUrl) {
      const confirmed = window.confirm(
        `Je winkelmand bevat ${cartQty} ${cartQty === 1 ? 'stuk' : 'stuks'} (${formatPrice(totals.total)}). De betaallink neemt dit aantal niet automatisch over. Kies op Stripe opnieuw ${cartQty} ${cartQty === 1 ? 'stuk' : 'stuks'} en controleer het eindtotaal. Doorgaan?`
      );
      if (!confirmed) {
        return;
      }
      window.location.href = product.paymentUrl;
      return;
    }

    if (hasCheckoutFallback) {
      const separator = product.checkoutUrl.includes('?') ? '&' : '?';
      const orderDetails = `qty=${encodeURIComponent(String(cartQty))}&discount=${encodeURIComponent(totals.discount.toFixed(2))}&total=${encodeURIComponent(totals.total.toFixed(2))}`;
      window.location.href = `${product.checkoutUrl}${separator}${orderDetails}`;
    }
  });
}

updateQtyView();
updateCartView();

const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');

if (menuToggle && primaryNav) {
  const closeMenu = () => {
    primaryNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Menu openen');
    document.body.classList.remove('nav-open');
  };

  const openMenu = () => {
    primaryNav.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Menu sluiten');
    document.body.classList.add('nav-open');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.contains('open');
    if (isOpen) {
      closeMenu();
      return;
    }
    openMenu();
  });

  primaryNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });

  document.addEventListener('click', event => {
    if (!primaryNav.classList.contains('open')) {
      return;
    }
    const clickedInsideMenu = primaryNav.contains(event.target) || menuToggle.contains(event.target);
    if (!clickedInsideMenu) {
      closeMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 680) {
      closeMenu();
    }
  });
}

