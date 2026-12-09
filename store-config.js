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
    livePriceNote: '€19 per stuk · kies tot 10 stuks',
    livePurchaseNote: 'Je kunt tot 10 stuks in je winkelmand leggen. Op de Stripe-betaalpagina moet je hetzelfde aantal opnieuw kiezen. Controleer verzendkosten, eventuele belastingen en het eindtotaal vóór betaling.',
    quantityMin: 1,
    quantityMax: 10,
    cartMax: 10,
    paymentUrl: 'https://buy.stripe.com/8x23cveBG8f35N77Ll4ko00',
    paymentRequiredNote: 'Direct betalen is nog niet actief.',
    checkoutUrl: '',
    socialProof: {
      soldLabel: '500+ verkocht',
      recommendationRate: 98,
      ratingValue: 4.8,
      ratingCount: 200
    },
    deliveryPromise: '🚚 Vandaag besteld, overmorgen thuis',
    inventoryCount: 12,
    lowStockThreshold: 15,
    analyticsEnabled: true
  }
};
