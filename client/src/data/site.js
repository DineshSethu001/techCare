// Business details shown across the site. Replace the [PLACEHOLDERS] before launch.
export const site = {
  name: 'SKR Systems',
  tagline: 'Your Technology, Our Responsibility.',
  phone: '[PHONE NUMBER]',
  phoneHref: 'tel:[PHONE NUMBER]',
  whatsapp: '[WHATSAPP NUMBER]',
  email: '[EMAIL ADDRESS]',
  address: '[BUSINESS ADDRESS]',
  hours: '[BUSINESS HOURS]',
  shopAddress: '[SHOP ADDRESS]',
  // Google Business Profile → 'Ask for reviews' → copy the link (looks like https://g.page/r/XXXX/review).
  // The 'Review us on Google' buttons stay hidden until this is a real https link.
  googleReviewUrl: '[GOOGLE REVIEW LINK]',
  currency: 'INR',
  locale: 'en-IN',
};

export const hasGoogleReviews = site.googleReviewUrl.startsWith('https://');
