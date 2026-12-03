export const SITE_CONFIG = {
  brandName: 'Techxsolutions',
  logoText: 'T',
  logoImageUrl: '/apple-touch-icon.png',
  tagline: 'Final year projects, developer training & internships',
  metaPixelId: '', // Optional: paste your Meta Pixel ID (e.g. '123456789012345') to auto-track PageView, InitiateCheckout & ₹11 Purchase

  contact: {
    whatsappNumber: '919227048595',
    whatsappDisplay: '+91 92270 48595',
    whatsappDefaultMessage: 'Hi Techxsolutions, I want to enquire about a Final Year Project.',
    email: 'support@techxsolutions.io'
  },

  social: {
    instagram: '',
    linkedin: ''
  },

  bookingFee: {
    amountInr: 11,
    policySummary:
      '100% adjusted against your selected project package, or refunded if no suitable project matches your requirement.'
  },

  packages: [
    {
      id: 'starter',
      badge: '',
      name: 'Starter',
      desc: 'For students who need project files.',
      price: '₹3,499',
      suggestedBudget: 'Below ₹5,000',
      featured: false,
      items: [
        'Complete source code',
        'Database files & schema',
        'Project report & synopsis',
        'PPT presentation',
        'Step-by-step installation guide'
      ]
    },
    {
      id: 'professional',
      badge: 'MOST POPULAR',
      name: 'Professional',
      desc: 'For students who want developer help.',
      price: '₹6,999',
      suggestedBudget: '₹5,000 – ₹10,000',
      featured: true,
      items: [
        'Everything in Starter',
        'Dedicated developer support',
        'Project explained module by module',
        'Small customizations included',
        '1-on-1 live project demo'
      ]
    },
    {
      id: 'premium',
      badge: '',
      name: 'Premium',
      desc: 'For students who want full training.',
      price: '₹11,999',
      suggestedBudget: '₹10,000 – ₹15,000',
      featured: false,
      items: [
        'Everything in Professional',
        'Live practical training sessions',
        'Viva & technical interview preparation',
        'Cloud / server deployment help',
        'Internship & certificate*'
      ]
    }
  ],

  packageFootnote:
    '*Internship certificate is issued after completing the practical training modules, project walkthrough, and evaluation assignment.',

  // Add verified student reviews here when ready (with sample: false)
  testimonials: []
};
