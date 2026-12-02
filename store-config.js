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
    livePriceNote: 'Incl. btw · vandaag aan actieprijs',
    livePurchaseNote: 'Actieprijs vandaag: €19 incl. btw. Voeg toe aan je mand en reken daarna af.',
    quantityMin: 1,
    quantityMax: 10,
    discountRule: {
      label: 'Korting: €2 per 2 stuks',
      threshold: 2,
      appliesEvery: 2,
      amountPerStep: 2
    },
    paymentUrl: '',
    paymentRequiredNote: 'Direct betalen is nog niet actief. Voeg eerst je Stripe/Mollie-betaallink toe in de configuratie.',
    checkoutUrl: 'mailto:Trendhoek1@gmail.com?subject=Bestelling%20fietsrichtingaanwijzer'
  }
};
