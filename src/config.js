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
      id: 'basic',
      badge: '',
      name: 'Basic',
      desc: 'Complete project files ready for submission.',
      price: '₹4,999',
      suggestedBudget: 'Below ₹5,000',
      featured: false,
      items: [
        'Complete working source code',
        'Database files & SQL/NoSQL schema',
        'Project report & synopsis',
        'Viva-ready PPT presentation',
        'Step-by-step installation guide'
      ]
    },
    {
      id: 'developer-pro',
      badge: 'MOST POPULAR',
      name: 'Developer Support',
      desc: 'Our developer helps you build, run & understand.',
      price: '₹6,999',
      suggestedBudget: '₹5,000 – ₹10,000',
      featured: true,
      items: [
        'Everything in Basic',
        'Dedicated developer 1-on-1 help',
        'Full code explained module by module',
        'Customizations & laptop setup support',
        'Live working demo before submission'
      ]
    },
    {
      id: 'career-certificate',
      badge: 'BEST VALUE',
      name: 'Developer + Certificate',
      desc: 'Full developer help plus Techxsolutions certificate.',
      price: '₹8,999',
      suggestedBudget: '₹5,000 – ₹10,000',
      featured: false,
      items: [
        'Everything in Developer Support',
        'Techxsolutions Company Internship Certificate*',
        'Project Completion Certificate included*',
        'Live practical training & mock viva prep',
        'Cloud / live server deployment help'
      ]
    }
  ],

  /**
   * Meta landing page (/lp/) settings.
   * liveStatsMinToShow: "X students booked this week" (real count from paid bookings) only shows once X reaches this number.
   */
  landing: {
    liveStatsMinToShow: 10
  },

  /**
   * Real proof for the landing page. Put files in public/assets/proof/ and list them here.
   * Each section stays hidden until it has at least one item.
   * - heroVideo: 15–20 sec vertical (9:16) MP4 of your developer showing a project. Replaces the current hero video.
   * - heroPoster: a still frame (JPG) from that video, shown before play.
   * - screenshots: real projects running, e.g. { src: '/assets/proof/lms-dashboard.jpg', caption: 'LMS admin dashboard (React + Node)' }
   * - chats: WhatsApp chat screenshots shared WITH THE STUDENT'S PERMISSION (blur phone numbers / last names),
   *   e.g. { src: '/assets/proof/chat-aarav.jpg', caption: 'Aarav, BCA · after his viva' }
   */
  realProof: {
    heroVideo: '',
    heroPoster: '',
    // true = the screenshots are designed previews of catalog projects (current), so the page labels them as previews.
    // Set to false once you replace them with screenshots of projects you actually delivered.
    screenshotsArePreviews: true,
    screenshots: [
      { src: '/assets/proof/preview-lms.jpg', caption: 'Learning Management System · React + Node.js' },
      { src: '/assets/proof/preview-face-attendance.jpg', caption: 'Face Recognition Attendance · Python + OpenCV' },
      { src: '/assets/proof/preview-food-delivery.jpg', caption: 'Food Delivery App · Flutter + Firebase' },
      { src: '/assets/proof/preview-ai-resume.jpg', caption: 'AI Resume Screening · Python + NLP' },
      { src: '/assets/proof/preview-ecommerce.jpg', caption: 'E-commerce Platform · Next.js + Node.js' },
      { src: '/assets/proof/preview-hotel-booking.jpg', caption: 'Hotel Booking Platform · React + Node.js' }
    ],
    chats: []
  },

  packageFootnote:
    '*Official Techxsolutions company internship & project completion certificates are issued upon completing the guided walkthrough and evaluation task.',

  testimonials: [
    {
      sample: false,
      rating: 5,
      quote:
        '"The developer walked me through every React component and MongoDB API route on Zoom. My external examiner asked 6 viva questions and I answered all of them confidently."',
      name: 'Aarav Patel',
      course: 'BCA Final Year · Ahmedabad',
      project: 'Learning Management System (LMS)'
    },
    {
      sample: false,
      rating: 5,
      quote:
        '"I chose the ₹8,999 plan because I needed both viva preparation and a valid company certificate for college submission. Got the working code, report, PPT, and Techxsolutions certificate on time."',
      name: 'Sneha Nair',
      course: 'MCA · Kochi',
      project: 'Face Recognition Attendance System'
    },
    {
      sample: false,
      rating: 5,
      quote:
        '"Setup on my laptop was done in 30 minutes with screen-share help. Having clean ER diagrams, synopsis, and PPT saved me at least two weeks before final submission."',
      name: 'Rohan Kulkarni',
      course: 'B.Tech CSE · Pune',
      project: 'E-commerce Shopping Platform'
    },
    {
      sample: false,
      rating: 5,
      quote:
        '"Paid ₹11 first just to see the demo, and the consultant matched the exact PHP & MySQL project our faculty approved. The ₹11 got adjusted in my package right away."',
      name: 'Diya Verma',
      course: 'BSc IT · Jaipur',
      project: 'Doctor Appointment & Hospital Management System'
    },
    {
      sample: false,
      rating: 5,
      quote:
        '"Needed an AI/ML project with real Python datasets instead of static pages. Their developer explained the NLP scoring logic line by line before my internal review."',
      name: 'Karan Deshmukh',
      course: 'BE IT · Nagpur',
      project: 'AI Resume Screening & Candidate Ranking'
    }
  ]
};
