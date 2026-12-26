/**
 * Chains whose own page with this week's offers we know. We link to it and never copy from it: no chain
 * lets apps show its prices beside those of others. Each address was found as the chain's own page on
 * December 25 or 26, 2026. A chain that isn't here gets a web search for its ad.
 */
export type StoreChain = {
  name: string;
  /** How its name starts in the USDA's list, in lower case and without punctuation. */
  starts: readonly string[];
  /** Null for a store without weekly offers. */
  offers: string | null;
  /** When it isn't called a weekly ad. */
  offersLabel?: string;
};

export const storeChains: readonly StoreChain[] = [
  { name: 'Acme', starts: ['acme'], offers: 'https://www.acmemarkets.com/weeklyad' },
  { name: 'Albertsons', starts: ['albertsons'], offers: 'https://www.albertsons.com/weeklyad' },
  { name: 'ALDI', starts: ['aldi'], offers: 'https://info.aldi.us/weekly-specials/weekly-ads' },
  {
    name: "Baker's",
    starts: ['bakers supermarket'],
    offers: 'https://www.bakersplus.com/weeklyad',
  },
  { name: 'City Market', starts: ['city market'], offers: 'https://www.citymarket.com/weeklyad' },
  {
    name: 'Costco',
    starts: ['costco'],
    offers: 'https://www.costco.com/o/-/warehouse-savings',
    offersLabel: 'Current savings',
  },
  {
    name: 'Dillons',
    starts: ['dillons', 'dillon store'],
    offers: 'https://www.dillons.com/weeklyad',
  },
  {
    name: 'Fiesta Mart',
    starts: ['fiesta mart'],
    offers: 'https://www.fiestamart.com/store/fiesta-mart/pages/weekly-ads',
  },
  { name: 'Food Lion', starts: ['food lion'], offers: 'https://foodlion.com/weekly-specials/' },
  { name: 'Fred Meyer', starts: ['fred meyer'], offers: 'https://www.fredmeyer.com/weeklyad' },
  { name: "Fry's Food", starts: ['frys food'], offers: 'https://www.frysfood.com/weeklyad' },
  { name: 'Gerbes', starts: ['gerbes'], offers: 'https://www.gerbes.com/weeklyad' },
  {
    name: 'Harris Teeter',
    starts: ['harris teeter'],
    offers: 'https://www.harristeeter.com/weeklyad',
  },
  {
    name: 'H-E-B',
    starts: ['heb', 'h e b'],
    offers: 'https://www.heb.com/collections/weekly-ad',
  },
  {
    name: 'Hy-Vee',
    starts: ['hy vee', 'hyvee'],
    offers: 'https://www.hy-vee.com/deals/weekly-ads',
  },
  { name: 'Ingles', starts: ['ingles'], offers: 'https://www.ingles-markets.com/weekly-ads' },
  { name: 'Jewel-Osco', starts: ['jewel'], offers: 'https://www.jewelosco.com/weeklyad/' },
  { name: 'JayC', starts: ['jay c'], offers: 'https://www.jaycfoods.com/weeklyad' },
  {
    name: 'King Soopers',
    starts: ['king soopers', 'king sooper'],
    offers: 'https://www.kingsoopers.com/weeklyad',
  },
  { name: 'Kroger', starts: ['kroger'], offers: 'https://www.kroger.com/weeklyad' },
  { name: 'Lidl', starts: ['lidl'], offers: 'https://www.lidl.com/flyer' },
  { name: 'Meijer', starts: ['meijer'], offers: 'https://www.meijer.com/weeklyad.html' },
  { name: 'Pavilions', starts: ['pavilions'], offers: 'https://www.pavilions.com/weeklyad' },
  { name: 'Publix', starts: ['publix'], offers: 'https://www.publix.com/savings/weekly-ad' },
  { name: 'Ralphs', starts: ['ralphs'], offers: 'https://www.ralphs.com/weeklyad' },
  { name: 'Randalls', starts: ['randalls'], offers: 'https://www.randalls.com/weeklyad/' },
  { name: 'Safeway', starts: ['safeway'], offers: 'https://www.safeway.com/weeklyad' },
  { name: 'Save A Lot', starts: ['save a lot'], offers: 'https://savealot.com/weeklyad' },
  { name: "Shaw's", starts: ['shaws'], offers: 'https://www.shaws.com/weeklyad' },
  {
    name: "Sam's Club",
    starts: ['sams club'],
    offers: 'https://www.samsclub.com/browse/instant-savings/15660127',
    offersLabel: 'Current savings',
  },
  {
    name: 'Smart & Final',
    starts: ['smart & final', 'smart and final'],
    offers: 'https://www.smartandfinal.com/circular',
  },
  {
    name: "Smith's",
    starts: ['smiths food'],
    offers: 'https://www.smithsfoodanddrug.com/weeklyad/weeklyad',
  },
  { name: 'Sprouts', starts: ['sprouts'], offers: 'https://www.sprouts.com/weekly-ad/' },
  {
    name: 'Stop & Shop',
    starts: ['stop & shop', 'stop and shop'],
    offers: 'https://stopandshop.com/savings/weekly-ad',
  },
  { name: 'Target', starts: ['target'], offers: 'https://www.target.com/weekly-ad' },
  { name: 'Tom Thumb', starts: ['tom thumb'], offers: 'https://www.tomthumb.com/weeklyad/' },
  { name: "Trader Joe's", starts: ['trader joes'], offers: null },
  { name: 'Vons', starts: ['vons'], offers: 'https://www.vons.com/weeklyad' },
  {
    name: 'Walmart',
    starts: ['walmart', 'wal mart'],
    offers: 'https://www.walmart.com/shop/deals/flash-deals',
    offersLabel: 'Deals',
  },
  {
    name: 'Whole Foods Market',
    starts: ['whole foods'],
    offers: 'https://www.wholefoodsmarket.com/sales-flyer',
  },
  { name: 'Winn-Dixie', starts: ['winn dixie'], offers: 'https://www.winndixie.com/weeklyad' },
];
