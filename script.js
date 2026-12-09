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
const soldCountBadge = document.querySelector('#sold-count-badge');
const reviewRateBadge = document.querySelector('#review-rate-badge');
const ratingBadge = document.querySelector('#rating-badge');
const deliveryPill = document.querySelector('#delivery-pill');
const reviewRatingValue = document.querySelector('#review-rating-value');
const reviewCountLabel = document.querySelector('#review-count-label');
const stockUrgency = document.querySelector('#stock-urgency');
const stickyBuyPrice = document.querySelector('#sticky-buy-price');
const stickyBuyNote = document.querySelector('#sticky-buy-note');
const mobileBuyButton = document.querySelector('#mobile-buy-button');
const checkoutHelper = document.querySelector('#checkout-helper');
const productSchemaNode = document.querySelector('#product-schema');
const faqSchemaNode = document.querySelector('#faq-schema');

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
const socialProof = product.socialProof || {};
const inventoryCount = Number.isInteger(product.inventoryCount) ? Math.max(0, product.inventoryCount) : null;
const lowStockThreshold = Number.isInteger(product.lowStockThreshold) ? product.lowStockThreshold : 15;
const analyticsEnabled = product.analyticsEnabled !== false;

const searchParams = new URLSearchParams(window.location.search);
const trafficSource = (searchParams.get('utm_source') || '').toLowerCase();
const trafficMedium = (searchParams.get('utm_medium') || '').toLowerCase();
const hasFbClickId = searchParams.has('fbclid');
const isCampaignTraffic = hasFbClickId
  || ['facebook', 'instagram', 'meta'].includes(trafficSource)
  || ['paid_social', 'social'].includes(trafficMedium);

const trackEvent = (name, payload = {}) => {
  if (!analyticsEnabled) {
    return;
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: name, ...payload });
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', name, payload);
  }
};

if (isCampaignTraffic) {
  document.body.classList.add('campaign-mode');
  trackEvent('campaign_landing_view', {
    source: trafficSource || 'unknown',
    medium: trafficMedium || 'unknown'
  });
}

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

if (stickyBuyPrice && liveEnabled) {
  stickyBuyPrice.textContent = formatPrice(product.price);
}

if (priceNote) {
  priceNote.textContent = liveEnabled
    ? (product.livePriceNote || 'Incl. btw · verzendinfo bij checkout')
    : (product.pendingPriceNote || 'Prijs wordt bevestigd');
}

if (checkoutHelper) {
  checkoutHelper.textContent = liveEnabled
    ? 'Je gaat naar een veilige Stripe checkout om je bestelling te bevestigen.'
    : 'Checkout wordt zichtbaar zodra bestellen actief is.';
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
    ? (product.livePurchaseNote || 'Na klikken op afrekenen ga je veilig naar Stripe om je bestelling te bevestigen.')
    : (liveEnabled
      ? (product.paymentRequiredNote || 'Direct betalen is nog niet geconfigureerd.')
      : 'Bestellen en betalen is nog niet mogelijk. De AliExpress-vermelding is geen Trendhoek-verkoopprijs.');
}

if (stockUrgency) {
  if (inventoryCount === null) {
    stockUrgency.textContent = 'Snelle levering zolang voorraad beschikbaar is.';
  } else if (inventoryCount === 0) {
    stockUrgency.textContent = 'Tijdelijk uitverkocht.';
  } else if (inventoryCount <= lowStockThreshold) {
    stockUrgency.textContent = `Nog ${inventoryCount} op voorraad · op = op`;
  } else {
    stockUrgency.textContent = `${inventoryCount}+ op voorraad`;
  }
}

if (stickyBuyNote && typeof product.deliveryPromise === 'string' && product.deliveryPromise.trim()) {
  stickyBuyNote.textContent = product.deliveryPromise.trim().replace(/^🚚\s*/, '');
}

if (soldCountBadge && typeof socialProof.soldLabel === 'string' && socialProof.soldLabel.trim()) {
  soldCountBadge.textContent = socialProof.soldLabel.trim();
}

if (reviewRateBadge) {
  const recommendationRate = Number.isFinite(socialProof.recommendationRate)
    ? Math.max(0, Math.min(100, socialProof.recommendationRate))
    : null;

  if (recommendationRate !== null) {
    reviewRateBadge.textContent = `${recommendationRate}% beveelt dit aan`;
  }
}

if (ratingBadge) {
  const ratingValue = Number.isFinite(socialProof.ratingValue) ? socialProof.ratingValue : null;
  const ratingCount = Number.isInteger(socialProof.ratingCount) && socialProof.ratingCount > 0
    ? socialProof.ratingCount
    : null;

  if (ratingValue !== null && ratingCount !== null) {
    ratingBadge.textContent = `${ratingValue.toFixed(1)}/5 score (${ratingCount}+ reviews)`;
  } else if (ratingValue !== null) {
    ratingBadge.textContent = `${ratingValue.toFixed(1)}/5 score`;
  }
}

if (deliveryPill && typeof product.deliveryPromise === 'string' && product.deliveryPromise.trim()) {
  deliveryPill.textContent = product.deliveryPromise.trim();
}

if (reviewRatingValue) {
  const ratingValue = Number.isFinite(socialProof.ratingValue) ? socialProof.ratingValue : null;
  if (ratingValue !== null) {
    reviewRatingValue.textContent = `${ratingValue.toFixed(1)}/5`;
  }
}

if (reviewCountLabel) {
  const ratingCount = Number.isInteger(socialProof.ratingCount) && socialProof.ratingCount > 0
    ? socialProof.ratingCount
    : null;
  if (ratingCount !== null) {
    reviewCountLabel.textContent = `${ratingCount}+`;
  }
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
    trackEvent('add_to_cart', {
      quantity: selectedQty,
      cart_quantity: cartQty,
      value: cartQty * (product.price || 0)
    });
  });
}

if (mobileBuyButton) {
  mobileBuyButton.disabled = !canSellDirect;
  mobileBuyButton.addEventListener('click', () => {
    if (!canSellDirect) {
      return;
    }
    cartQty = Math.min(cartMax, cartQty + selectedQty);
    updateCartView();
    document.querySelector('#cart-summary')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    trackEvent('sticky_buy_click', {
      quantity: selectedQty,
      cart_quantity: cartQty
    });
  });
}

if (checkoutButton) {
  if (canSellDirect) {
    checkoutButton.textContent = 'Ga naar veilige Stripe checkout';
  }

  checkoutButton.addEventListener('click', () => {
    if (!liveEnabled || cartQty <= 0) {
      return;
    }

    const totals = calculateCartTotals(cartQty);
    trackEvent('begin_checkout', {
      quantity: cartQty,
      value: totals.total,
      discount: totals.discount
    });

    checkoutButton.classList.add('is-loading');
    checkoutButton.disabled = true;
    checkoutButton.textContent = 'Doorsturen naar Stripe…';

    if (hasDirectPaymentUrl) {
      window.setTimeout(() => {
        window.location.href = product.paymentUrl;
      }, 120);
      return;
    }

    if (hasCheckoutFallback) {
      const separator = product.checkoutUrl.includes('?') ? '&' : '?';
      const orderDetails = `qty=${encodeURIComponent(String(cartQty))}&discount=${encodeURIComponent(totals.discount.toFixed(2))}&total=${encodeURIComponent(totals.total.toFixed(2))}`;
      window.setTimeout(() => {
        window.location.href = `${product.checkoutUrl}${separator}${orderDetails}`;
      }, 120);
    }
  });
}

const buildStructuredData = () => {
  const productPrice = hasValidPrice(product.price) ? product.price : null;
  const ratingValue = Number.isFinite(socialProof.ratingValue) ? socialProof.ratingValue : null;
  const ratingCount = Number.isInteger(socialProof.ratingCount) && socialProof.ratingCount > 0
    ? socialProof.ratingCount
    : null;

  if (productSchemaNode && productPrice !== null) {
    const productSchema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name || 'Fietsachterlicht met richtingaanwijzers',
      image: [
        new URL('product-media/fietslicht-01.avif', window.location.href).href,
        new URL('product-media/fietslicht-02.avif', window.location.href).href,
        new URL('product-media/fietslicht-03.avif', window.location.href).href
      ],
      description: 'Oplaadbare fietsachterlamp met draadloze afstandsbediening en LED-richtingaanwijzers.',
      brand: {
        '@type': 'Brand',
        name: 'Trendhoek'
      },
      offers: {
        '@type': 'Offer',
        url: window.location.href,
        priceCurrency: product.currency || 'EUR',
        price: productPrice,
        availability: liveEnabled && inventoryCount !== 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition'
      }
    };

    if (ratingValue !== null && ratingCount !== null) {
      productSchema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue,
        reviewCount: ratingCount
      };
    }

    productSchemaNode.textContent = JSON.stringify(productSchema);
  }

  if (faqSchemaNode) {
    const faqItems = Array.from(document.querySelectorAll('.faq-list details'))
      .map(item => {
        const q = item.querySelector('summary')?.childNodes?.[0]?.textContent?.trim();
        const a = item.querySelector('p')?.textContent?.trim();
        if (!q || !a) {
          return null;
        }
        return {
          '@type': 'Question',
          name: q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: a
          }
        };
      })
      .filter(Boolean);

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems
    };

    faqSchemaNode.textContent = JSON.stringify(faqSchema);
  }
};

updateQtyView();
updateCartView();
buildStructuredData();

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

