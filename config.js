// Settings for the whole site, in one place.
window.NORVELO = {
  email: 'info@norvelo.app',
  repo: 'deskhandau-tech/norvelo',
  buy: 'https://buy.polar.sh/polar_cl_mb650XQgA9QkoXPgoamwm1h97yk1acFzGsVTo4cjQrT',
  // false while payments are not open: every Buy button says checkout is not open yet (and the offer bar and the
  // phone packs are hidden). Set to true when checkout works.
  checkoutOpen: false,
  // The phone packs' checkout links (Polar). Their metadata must hold pack = phone30 (30 days) and pack = phone365 (a year).
  // A pack whose link is empty is not offered; with both empty, "Get more phone use" says it is coming soon.
  phonePack: { month: 'https://buy.polar.sh/polar_cl_L7crE1iSXNCstjUuMo6rdLRRN2ABJEigAx7c62dmRei', year: 'https://buy.polar.sh/polar_cl_99gk1nC5GaALbCBPQBP7XH0cfMAFrLgy5FSj02WOG8y' },
  // The address of the reviews service (a Cloudflare Worker). While this is empty, the review form
  // opens an email instead, and no reviews are shown on the home page.
  api: 'https://norvelo-feedback.deskhandau.workers.dev',
  // Pro's price in US dollars, for the friend price shown with a referral link (20% off). Change it when the price changes.
  price: 29,
  // The thin offer bar at the top of every page. It only shows while on is true and before the "until" date.
  // The code must exist in Polar first (Products → Discounts), with the same amount off.
  offer: { on: true, code: 'LAUNCH', price: 19, until: '2027-01-31', text: 'Launch offer' }
};
