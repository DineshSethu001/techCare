export const faqs = [
  {
    topic: 'Booking and pricing',
    items: [
      {
        q: 'Do I have to pay before you start?',
        a: 'No. We inspect the problem first and send you a quote. Work only starts after you approve the price.',
      },
      {
        q: 'How do I book a service?',
        a: 'Fill in the request form with your contact details and a short description of the problem. You will get a request ID straight away.',
      },
      {
        q: 'Is there an inspection charge?',
        a: 'Any inspection or visit charge is shared with you before the visit. Current rates: [INSPECTION CHARGE].',
      },
    ],
  },
  {
    topic: 'Tracking and updates',
    items: [
      {
        q: 'How do I track my request?',
        a: 'Open Track request and enter your request ID with the mobile number or email you used when booking. Both must match.',
      },
      {
        q: 'I lost my request ID. What should I do?',
        a: 'Contact us with the mobile number you booked with and we will find it for you.',
      },
      {
        q: 'How will I know when the work is done?',
        a: 'The tracking page updates at every step, and we message you when the service is completed.',
      },
    ],
  },
  {
    topic: 'Service and warranty',
    items: [
      {
        q: 'Can you fix problems remotely?',
        a: 'Many software, Windows, network and CCTV app issues can be fixed over a secure remote session. Hardware repairs need a visit or a shop drop-off.',
      },
      {
        q: 'Do you give a warranty?',
        a: 'Yes. Completed work carries a service warranty. The warranty period for your job is shown on your tracking page and invoice.',
      },
      {
        q: 'Is my data safe during repairs?',
        a: 'We only access what is needed to fix the problem. We recommend a backup before any repair and can help you make one.',
      },
    ],
  },
];

export const allFaqs = faqs.flatMap((g) => g.items);
