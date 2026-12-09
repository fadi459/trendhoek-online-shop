/*
  Trendhoek verkoopt één product via een Stripe Payment Link.
  De Stripe-checkout is ingesteld op één artikel per bestelling.
  Controleer productdocumentatie, voorraad, levering en retourafhandeling.
*/
window.TRENDHOEK_CONFIG = {
  product: {
    name: 'Oplaadbare fietslamp met richtingaanwijzers',
    aliexpressItemId: '1005009328940235',
    price: 19,
    compareAtPrice: null,
    currency: 'EUR',
    enabled: true,
    ctaEnabled: 'In winkelmand',
    ctaDisabled: 'Nog niet te koop',
    pendingPriceLabel: 'Prijs volgt',
    pendingPriceNote: 'Prijs wordt bevestigd',
    livePriceNote: '€19 per stuk · controleer het totaal op Stripe',
    livePurchaseNote: 'Je bestelt één fietslamp voor €19. Controleer verzendkosten, eventuele belastingen en het eindtotaal op de Stripe-betaalpagina.',
    quantityMin: 1,
    quantityMax: 1,
    cartMax: 1,
    paymentUrl: 'https://buy.stripe.com/8x23cveBG8f35N77Ll4ko00',
    paymentRequiredNote: 'Direct betalen is nog niet actief.',
    checkoutUrl: ''
  }
};
