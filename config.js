/**
 * Central site configuration.
 * Update brandName, logo, contact, pricing, and policy details here once ready.
 */
window.SITE_CONFIG = {
  brandName: "Techxsolutions",
  logoText: "T",
  logoImageUrl: "./assets/logo.jpg",
  tagline: "Final year projects, developer training & internships",

  contact: {
    whatsappNumber: "", // Digits with country code, e.g. "919876543210"
    whatsappDefaultMessage: "Hi Techxsolutions, I want to enquire about a Final Year Project.",
    email: "support@techxsolutions.io"
  },

  social: {
    instagram: "", // e.g. "https://instagram.com/yourhandle"
    linkedin: ""   // e.g. "https://linkedin.com/company/yourcompany"
  },

  bookingFee: {
    amountInr: 11,
    policySummary: "100% adjusted against your selected project package, or refunded if no suitable project matches your requirement."
  },

  packages: [
    {
      id: "starter",
      badge: "",
      name: "Starter",
      desc: "For students who need project files.",
      price: "₹3,499", // Update with your final price
      suggestedBudget: "Below ₹5,000",
      featured: false,
      items: [
        "Complete source code",
        "Database files & schema",
        "Project report & synopsis",
        "PPT presentation",
        "Step-by-step installation guide"
      ]
    },
    {
      id: "professional",
      badge: "MOST POPULAR",
      name: "Professional",
      desc: "For students who want developer help.",
      price: "₹6,999", // Update with your final price
      suggestedBudget: "₹5,000 – ₹10,000",
      featured: true,
      items: [
        "Everything in Starter",
        "Dedicated developer support",
        "Project explained module by module",
        "Small customizations included",
        "1-on-1 live project demo"
      ]
    },
    {
      id: "premium",
      badge: "",
      name: "Premium",
      desc: "For students who want full training.",
      price: "₹11,999", // Update with your final price
      suggestedBudget: "₹10,000 – ₹15,000",
      featured: false,
      items: [
        "Everything in Professional",
        "Live practical training sessions",
        "Viva & technical interview preparation",
        "Cloud / server deployment help",
        "Internship & certificate*"
      ]
    }
  ],

  packageFootnote: "*Internship certificate is issued after completing the practical training modules, project walkthrough, and evaluation assignment.",

  // Replace with verified student testimonials when ready
  testimonials: [
    {
      sample: true,
      quote: "\"[Student feedback goes here – what the project and developer support helped them achieve.]\"",
      name: "[Student Name]",
      course: "[Course] · [College]",
      project: "Doctor Appointment & Hospital Management System"
    },
    {
      sample: true,
      quote: "\"[Student feedback goes here – e.g. how live training helped in the viva.]\"",
      name: "[Student Name]",
      course: "[Course] · [College]",
      project: "Face Recognition Attendance System"
    },
    {
      sample: true,
      quote: "\"[Student feedback goes here – e.g. how documentation and PPT saved time.]\"",
      name: "[Student Name]",
      course: "[Course] · [College]",
      project: "E-commerce Shopping Platform"
    },
    {
      sample: true,
      quote: "\"[Student feedback goes here – e.g. internship experience.]\"",
      name: "[Student Name]",
      course: "[Course] · [College]",
      project: "Learning Management System (LMS)"
    }
  ]
};
