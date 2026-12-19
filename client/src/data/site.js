// Business details shown across the site. Replace the [PLACEHOLDERS] before launch.
export const site = {
  name: 'SKR Systems',
  tagline: 'Your Technology, Our Responsibility.',
  phone: '97895 61762',
  phoneHref: 'tel:+919789561762',
  whatsapp: '919789561762',
  email: 'kosal665@gmail.com',
  address: 'No. 88, Pillaiyar Kovil Street, Virupatchipuram, Vellore – 632002',
  hours: '9 AM – 7 PM',
  shopAddress: 'No. 88, Pillaiyar Kovil Street, Virupatchipuram, Vellore – 632002',
  inspectionCharge: '₹200 (minimum)',
  // Google Business Profile → 'Ask for reviews' → copy the link (looks like https://g.page/r/XXXX/review).
  // The 'Review us on Google' buttons stay hidden until this is a real https link.
  googleReviewUrl: '[GOOGLE REVIEW LINK]',
  // Reviews tab of the SKR SYSTEMS Google Maps listing. Used for "Read our reviews on
  // Google" and as the review button's link until googleReviewUrl is set.
  googleMapsReviewsUrl:
    'https://www.google.com/maps/place/SKR+SYSTEMS/@12.8896346,79.1326529,17z/data=!4m8!3m7!1s0x3bad390011c56881:0xdb2ffa65d79ecaf0!8m2!3d12.8896294!4d79.1352278!9m1!1b1!16s%2Fg%2F11lcw3v1z8',
  currency: 'INR',
  locale: 'en-IN',
};

// Real reviews copied from the SKR SYSTEMS Google listing, shown as Google review
// cards when the server has no Places API key. Copy them exactly as written on Google.
// { author: 'Name', rating: 5, comment: 'Review text', relativeTime: '2 months ago' }
export const googleReviews = [];

export const hasGoogleReviews = site.googleReviewUrl.startsWith('https://');
