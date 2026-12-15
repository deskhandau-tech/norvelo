// Settings for the whole site, in one place.
window.NORVELO = {
  email: 'info@norvelo.app',
  repo: 'deskhandau-tech/norvelo',
  buy: 'https://buy.polar.sh/polar_cl_mb650XQgA9QkoXPgoamwm1h97yk1acFzGsVTo4cjQrT',
  // The 30-day phone pack's checkout link (Polar). Its metadata must hold pack = phone30. While this is empty,
  // "Get more phone use" says it is coming soon.
  phonePack: '',
  // The address of the reviews service (a Cloudflare Worker). While this is empty, the review form
  // opens an email instead, and no reviews are shown on the home page.
  api: 'https://norvelo-feedback.deskhandau.workers.dev',
  // Pro's price in US dollars, for the friend price shown with a referral link (20% off). Change it when the price changes.
  price: 29,
  // The thin offer bar at the top of every page. It only shows while on is true and before the "until" date.
  // The code must exist in Polar first (Products → Discounts), with the same amount off.
  offer: { on: true, code: 'LAUNCH', price: 19, until: '2027-01-31', text: 'Launch offer' }
};
