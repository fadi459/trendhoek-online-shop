/*
  Trendhoek verkoopt één product via een Stripe Payment Link.
  De website stuurt klanten naar Stripe om daar het aantal te kiezen.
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
    livePriceNote: '€19 per stuk · kies aantal bij afrekenen',
    livePurchaseNote: 'Kies het aantal op de Stripe-betaalpagina. De prijs is €19 per stuk; controleer verzendkosten, eventuele belastingen en het eindtotaal vóór betaling.',
    quantityMin: 1,
    quantityMax: 1,
    cartMax: 1,
    paymentUrl: 'https://buy.stripe.com/8x23cveBG8f35N77Ll4ko00',
    paymentRequiredNote: 'Direct betalen is nog niet actief.',
    checkoutUrl: ''
  }
};
