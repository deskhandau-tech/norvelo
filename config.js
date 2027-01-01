// Settings for the whole site, in one place.
window.NORVELO = {
  email: 'info@norvelo.app',
  repo: 'deskhandau-tech/norvelo',
  // The Windows installer the Download buttons fetch if the newest version can't be looked up. It must be the file itself,
  // never a web page, so a click always downloads and the visitor stays on this site. Raise it with each release.
  setup: 'https://github.com/deskhandau-tech/norvelo/releases/download/0.9.60/Norvelo-Setup-0.9.60.exe',
  // licenses/2: each key covers 2 PCs, as the pages promise. Without it the checkout sells a key for 1 PC.
  buy: 'https://checkout.freemius.com/product/49292/plan/87061/licenses/2/',
  // false while payments are not open: every Buy button says checkout is not open yet (and the offer bar and the
  // phone packs are hidden). Set to true when checkout works.
  checkoutOpen: true,
  // The phone packs' checkout links. A pack whose link is empty is not offered; with both empty, "Get more phone use"
  // says it is coming soon. Empty for now: the packs are not set up at the new checkout yet.
  phonePack: { month: '', year: '' },
  // The address of the reviews service (a Cloudflare Worker). While this is empty, the review form
  // opens an email instead, and no reviews are shown on the home page.
  api: 'https://norvelo-feedback.deskhandau.workers.dev',
  // Pro's yearly price in US dollars. Change it when the price changes.
  price: 29,
  // The friend price (20% off) shown with a referral link. false until a matching coupon exists at the checkout:
  // a friend's link is still remembered, but no lower price is shown or promised.
  referral: false,
  // The thin offer bar at the top of every page. It only shows while on is true and before the "until" date.
  // The code must exist at the checkout first (a coupon), with the same amount off: price here is the yearly price
  // with the offer, and the same amount comes off the one-time price. The coupon covers the first payment only, so the
  // site says "first year, then" the full price; if the coupon is ever changed to cover renewals, change that wording too.
  offer: { on: true, code: 'LAUNCH', price: 19, until: '2027-01-31', text: 'Launch offer' }
};
