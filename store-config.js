/*
  Trendhoek toont voorlopig één productconcept.
  De verkoopprijs is leeg en bestellen blijft uitgeschakeld tot product,
  documentatie, voorraad, verzending en checkout zijn bevestigd.
*/
window.TRENDHOEK_CONFIG = {
  product: {
    name: 'Draadloze fietsrichtingaanwijzer met LED-achterlicht',
    aliexpressItemId: '1005009328940235',
    price: 19,
    compareAtPrice: 29.99,
    currency: 'EUR',
    enabled: true,
    ctaEnabled: 'Voeg toe aan mand',
    ctaDisabled: 'Nog niet te koop',
    pendingPriceLabel: 'Prijs volgt',
    pendingPriceNote: 'Prijs wordt bevestigd',
    livePriceNote: 'Incl. btw · gratis bezorging',
    livePurchaseNote: 'Actieprijs vandaag: €19 incl. btw. Vanaf 2 stuks krijg je 5% korting op je bestelling.',
    quantityMin: 1,
    quantityMax: 10,
    cartMax: 99,
    discountRule: {
      label: '5% korting vanaf 2 stuks',
      type: 'percentage',
      threshold: 2,
      percentage: 5
    },
    paymentUrl: '',
    paymentRequiredNote: 'Direct betalen is nog niet actief. Voeg eerst je Stripe/Mollie-betaallink toe in de configuratie.',
    checkoutUrl: 'mailto:Trendhoek1@gmail.com?subject=Bestelling%20fietsrichtingaanwijzer'
  }
};
