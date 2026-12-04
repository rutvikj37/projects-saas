export const CATALOG_DATA = {
  heroPoints: [
    '30 Real-World Projects',
    'Complete Source Code',
    'Dedicated Developer Support',
    'Live Practical Training',
    'PPT & Project Documentation'
  ],

  floats: [
    { t: 'Source Code & DB', icon: '</>', bg: '#EAF0FF', fg: '#1E3FD1' },
    { t: 'Report & PPT Pack', icon: 'DOC', bg: '#F3E8FF', fg: '#7C3AED' },
    { t: '1-on-1 Live Training', icon: 'LIVE', bg: '#DCFCE7', fg: '#15803D' },
    { t: 'Internship Certificate', icon: 'CERT', bg: '#FFEDD5', fg: '#C2410C' }
  ],

  stats: [
    { big: '2,000+', small: 'Student Projects Completed', icon: 'M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5' },
    { big: '30', small: 'Industry Projects', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
    { big: '8', small: 'Core Tech Stacks', icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6' },
    { big: '1-on-1', small: 'Developer Mentorship', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6' }
  ],

  degreeOutcomes: [
    {
      tag: 'BCA · BSC IT',
      title: 'Clean Full-Stack & PHP/MySQL Projects',
      desc: 'Run-ready database projects with ER/DFD diagrams, setup walkthrough on your laptop, and clear code explanation.',
      highlight: 'Popular: LMS, HR & Payroll, Job Portal'
    },
    {
      tag: 'MCA · MSC IT',
      title: 'Scalable Architecture & AI/ML Systems',
      desc: 'Production-grade MERN, Next.js, Django, and ML models with API documentation and architecture slides.',
      highlight: 'Popular: Multi-Vendor Marketplace, AI Resume Screener'
    },
    {
      tag: 'B.TECH · BE',
      title: 'Deep Tech, Web + Mobile & Research Reports',
      desc: 'IEEE-aligned project reports, mobile + web integrations, and mock technical viva & placement interview prep.',
      highlight: 'Popular: Face Recognition, Sales Forecasting, Hotel Web+App'
    },
    {
      tag: 'DIPLOMA IT',
      title: 'Practical Guided Apps & Easy Viva Prep',
      desc: 'Step-by-step installation, database walkthrough, and ready presentation PPT tailored to diploma submission rubrics.',
      highlight: 'Popular: Inventory Software, Restaurant POS, Exam Portal'
    }
  ],

  services: [
    { t: 'Final Year Project', d: 'Choose from 30 industry-oriented projects across Business CRM, Web & Mobile, and AI & Machine Learning.', icon: 'M3 4h18v12H3zM8 20h8M12 16v4' },
    { t: 'Complete Source Code', d: 'Get clean, structured source code with database schema, seed data, and setup instructions.', icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6' },
    { t: 'Dedicated Developer', d: 'Work 1-on-1 with an experienced developer who explains architecture, APIs, and code flow.', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6' },
    { t: 'Live Practical Training', d: 'Attend live coding & walkthrough sessions to master your project and prepare for your viva.', icon: 'M15 10l5-3v10l-5-3zM3 6h12v12H3z' },
    { t: 'PPT & Project Reports', d: 'Receive synopsis, ER/DFD diagrams, formatted project report, and viva-ready PPT slides.', icon: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8' },
    { t: 'Internship & Certificate', d: 'Gain practical software engineering exposure and earn an internship certificate on completion.', icon: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 22l5-3 5 3-1.5-8' }
  ],

  workflow: [
    { step: '01', title: 'Book Consultation (₹11)', desc: 'Share your course, tech preference, and deadline. Confirm for ₹11 (100% adjustable).' },
    { step: '02', title: 'Project Demo & Selection', desc: 'Our consultant demonstrates matching projects and locks your title & tech stack.' },
    { step: '03', title: 'Code, Setup & Docs', desc: 'Receive full source code, database files, synopsis, report, and PPT within 24–72 hrs.' },
    { step: '04', title: 'Live Training & Viva Prep', desc: 'Understand every module with your developer and practice mock viva Q&A.' }
  ],

  categories: ['All', 'Business Software & CRM', 'Web & Mobile Apps', 'AI & Machine Learning'],

  /** Bestsellers shown on the landing page (full catalog lives at /projects). */
  featuredProjectIds: [
    'lms',
    'ecommerce-shopping',
    'face-recognition-attendance',
    'visa-crm',
    'food-delivery-app',
    'ai-resume-screening',
    'hotel-booking',
    'job-portal'
  ],

  techCoverage: [
    { tech: 'React.js + Node.js', suitable: 'CRM, ERP, LMS, E-commerce', filterKey: 'React.js' },
    { tech: 'PHP + MySQL', suitable: 'Management systems, portals', filterKey: 'PHP' },
    { tech: 'Python + Django/Flask', suitable: 'AI systems, dashboards', filterKey: 'Flask' },
    { tech: 'Python + ML', suitable: 'Prediction, classification, recommendation', filterKey: 'ML' },
    { tech: 'Flutter', suitable: 'Food delivery, grocery, rental apps', filterKey: 'Flutter' },
    { tech: 'React Native', suitable: 'Shopping and booking apps', filterKey: 'React Native' },
    { tech: 'Java', suitable: 'Android applications', filterKey: 'Java' },
    { tech: 'Next.js', suitable: 'Course selling, marketplace, e-commerce', filterKey: 'Next.js' }
  ],

  projects: [
    {
      no: 1, id: 'lms', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/lms.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/42H3JH8QI5.jpg',
      t: 'Learning Management System (LMS)',
      d: 'Manage students, instructors, courses, assignments, online exams, and attendance in one portal.',
      tech: 'React.js, Node.js, MongoDB', duration: '3–5 days with training',
      modules: ['Role-Based Admin / Faculty / Student Panels', 'Course Video & Notes Management', 'Quizzes, Assignments & Auto-Grading', 'Attendance & Progress Reports'],
      deliverables: ['Full Source Code', 'Database Schema & Seed Data', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 2, id: 'course-selling', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/course-selling.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/9EFFLCVS23.jpg',
      t: 'Online Course Selling Platform',
      d: 'Sell recorded or live courses with cart, Razorpay checkout, coupons, and student video player.',
      tech: 'Next.js, Node.js, PostgreSQL', duration: '3–5 days with training',
      modules: ['Course Catalog, Previews & Reviews', 'Cart, Coupons & Payment Checkout', 'Protected Student Video Dashboard', 'Instructor Earnings & Analytics'],
      deliverables: ['Full Source Code', 'Database Schema & Seed Data', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 3, id: 'visa-crm', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/visa-crm.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/6KKR2X9MGV.jpg',
      t: 'Visa & Immigration Management CRM',
      d: 'Track visa applicants, country checklists, document verification, and embassy stage timelines.',
      tech: 'React.js, Node.js, PostgreSQL', duration: '3–5 days with training',
      modules: ['Applicant Lead & Case Pipeline', 'Country-Wise Document Checklist', 'Status Milestones & Follow-Up Alerts', 'Counselor & Branch Reports'],
      deliverables: ['Full Source Code', 'Database Schema & Seed Data', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 4, id: 'real-estate-crm', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/real-estate-crm.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/UIU7D31EDY.jpg',
      t: 'Real Estate CRM & Property Management',
      d: 'Manage property listings, site visits, buyer leads, broker commissions, and booking ledgers.',
      tech: 'React.js, Node.js, MySQL', duration: '3–5 days with training',
      modules: ['Property Inventory & Unit Availability', 'Buyer Inquiry & Site Visit Scheduler', 'Broker Commission & Payment Tracker', 'Sales & Occupancy Analytics'],
      deliverables: ['Full Source Code', 'MySQL Database Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 5, id: 'lead-to-deal-crm', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/lead-to-deal-crm.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/9699Y6WKLD.jpg',
      t: 'Lead-to-Deal Sales Management System',
      d: 'Capture leads, track Kanban deal stages, generate quotations, and monitor sales team targets.',
      tech: 'React.js, Node.js, MongoDB', duration: '3–5 days with training',
      modules: ['Kanban Deal Pipeline & Stages', 'Lead Assignment & Follow-Up Reminders', 'Quotation & Invoice PDF Export', 'Team Conversion Funnel Charts'],
      deliverables: ['Full Source Code', 'Database Collections & Seed', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 6, id: 'travel-agency-crm', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/travel-agency-crm.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/I54H0TYV9C.jpg',
      t: 'Travel Agency Management CRM',
      d: 'Build tour packages, handle customer bookings, itineraries, vendor payments, and invoices.',
      tech: 'PHP, MySQL', duration: '2–4 days with training',
      modules: ['Tour Package & Itinerary Builder', 'Customer Inquiry & Booking Desk', 'Hotel/Transport Vendor Ledger', 'Booking Receipt & GST Invoices'],
      deliverables: ['Full Source Code', 'MySQL .sql Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 7, id: 'restaurant-pos', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/restaurant-pos.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/0HCMIT272C.jpg',
      t: 'Food Ordering & Restaurant Management System',
      d: 'Handle digital QR menus, dine-in table orders, kitchen KOT queue, and billing reports.',
      tech: 'PHP, MySQL', duration: '2–4 days with training',
      modules: ['Category Menu & Table Management', 'Online Order & Kitchen KOT Screen', 'POS Billing & Discount Rules', 'Daily Sales & Popular Dish Reports'],
      deliverables: ['Full Source Code', 'MySQL .sql Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 8, id: 'manufacturing-erp', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/manufacturing-erp.jpg',
      sourceUrl: 'https://images.rawpixel.com/image_1300/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvZmw0Nzk3MTExMTMyLWltYWdlLWt1NTZ4aGY5LmpwZw.jpg',
      t: 'Manufacturing ERP Management System',
      d: 'Coordinate Bill of Materials (BOM), raw material stock, production batches, and dispatch.',
      tech: 'React.js, Node.js, PostgreSQL', duration: '4–6 days with training',
      modules: ['Bill of Materials & Work Orders', 'Raw Material & Finished Goods Stock', 'Production Stage & QC Tracking', 'Vendor PO & Dispatch Ledger'],
      deliverables: ['Full Source Code', 'PostgreSQL Schema', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 9, id: 'hr-payroll', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/hr-payroll.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/JBW2PXDOL6.jpg',
      t: 'HR & Payroll Management System',
      d: 'Automate employee records, attendance logs, leave approvals, and monthly salary slips.',
      tech: 'PHP, MySQL', duration: '2–4 days with training',
      modules: ['Employee Directory & Departments', 'Daily Attendance & Leave Workflow', 'Automated Payslip PDF Generation', 'Deduction & Bonus Ledger'],
      deliverables: ['Full Source Code', 'MySQL .sql Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 10, id: 'inventory-stock', cat: 'Business Software & CRM', type: 'Web',
      image: '/assets/projects/inventory-stock.jpg',
      sourceUrl: 'https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL3B4ODkwMDEzLWltYWdlLWt3dnV1bnMxLmpwZw.jpg',
      t: 'Inventory & Stock Management Software',
      d: 'Monitor multi-warehouse stock, low-stock alerts, purchase orders, and barcode billing.',
      tech: 'PHP, MySQL', duration: '2–4 days with training',
      modules: ['Real-Time Stock In / Stock Out', 'Low-Stock Threshold Alerts', 'Supplier & Purchase Order History', 'Sales Invoice & Valuation Reports'],
      deliverables: ['Full Source Code', 'MySQL .sql Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 11, id: 'ecommerce-shopping', cat: 'Web & Mobile Apps', type: 'Web + App',
      image: '/assets/projects/ecommerce-shopping.jpg',
      sourceUrl: 'https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMTYxMzIzLWltYWdlLWt3eXIxa3hmLmpwZw.jpg',
      t: 'E-commerce Shopping Platform',
      d: 'Full-featured online store across web and mobile with search filters, cart, checkout, and tracking.',
      tech: 'Next.js, React Native, Node.js', duration: '4–6 days with training',
      modules: ['Web Storefront + Mobile Shopping App', 'Faceted Filters, Wishlist & Cart', 'Online Payment & Order Tracking', 'Admin Product & Order Dashboard'],
      deliverables: ['Web + Mobile Source Code', 'Database & Seed Catalog', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 12, id: 'multi-vendor-marketplace', cat: 'Web & Mobile Apps', type: 'Web',
      image: '/assets/projects/multi-vendor-marketplace.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/YK0P22J6D7.jpg',
      t: 'Multi-Vendor Marketplace',
      d: 'Enable independent sellers to register, list products, manage inventory, and track payouts.',
      tech: 'Next.js, Node.js, PostgreSQL', duration: '4–6 days with training',
      modules: ['Vendor Registration & Storefronts', 'Commission & Payout Settlement', 'Multi-Seller Cart & Order Splitting', 'Super Admin Moderation Panel'],
      deliverables: ['Full Source Code', 'PostgreSQL Schema', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 13, id: 'food-delivery-app', cat: 'Web & Mobile Apps', type: 'App',
      image: '/assets/projects/food-delivery-app.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/AWEH8SQCHN.jpg',
      t: 'Food Delivery Mobile Application',
      d: 'Browse nearby restaurants, customize dishes, apply coupons, and track live order delivery.',
      tech: 'Flutter, Node.js / Firebase', duration: '4–6 days with training',
      modules: ['Restaurant Menu & Cart Customization', 'Live Order Status & Map Tracking', 'Delivery Partner Pickup Flow', 'Promo Codes & Ratings'],
      deliverables: ['Flutter App Source Code', 'Backend / Firebase Setup', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 14, id: 'grocery-delivery-app', cat: 'Web & Mobile Apps', type: 'App',
      image: '/assets/projects/grocery-delivery-app.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/975FOJMNYA.jpg',
      t: 'Grocery Delivery Application',
      d: 'Fast grocery ordering app with category aisles, scheduled delivery slots, and wallet credits.',
      tech: 'Flutter, Node.js, MongoDB', duration: '4–6 days with training',
      modules: ['Pin-Code Check & Category Aisles', 'Express & Scheduled Time Slots', 'In-App Wallet & Order History', 'Store Inventory Admin Panel'],
      deliverables: ['Flutter App + API Source', 'Database Seed Data', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 15, id: 'hotel-booking', cat: 'Web & Mobile Apps', type: 'Web + App',
      image: '/assets/projects/hotel-booking.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/DGBAEIS339.jpg',
      t: 'Hotel Booking & Reservation Platform',
      d: 'Search hotels by city and dates, compare room types, reserve rooms, and manage check-ins.',
      tech: 'React.js, React Native, Node.js', duration: '4–6 days with training',
      modules: ['Date-Range Room Availability Engine', 'Dynamic Pricing & Amenities Filter', 'Booking Confirmation & Receipts', 'Hotel Partner & Admin Console'],
      deliverables: ['Web + Mobile Source Code', 'Database Schema', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 16, id: 'job-portal', cat: 'Web & Mobile Apps', type: 'Web',
      image: '/assets/projects/job-portal.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/LSEX2DCZE4.jpg',
      t: 'Online Job Portal & Recruitment Platform',
      d: 'Connect job seekers and recruiters with resume uploads, skill filters, and application tracking.',
      tech: 'PHP, MySQL', duration: '2–4 days with training',
      modules: ['Candidate Profile & Resume Upload', 'Recruiter Job Posting & Shortlisting', 'Application Status Pipeline', 'Admin Moderation & Reports'],
      deliverables: ['Full Source Code', 'MySQL .sql Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 17, id: 'hospital-management', cat: 'Web & Mobile Apps', type: 'Web + App',
      image: '/assets/projects/hospital-management.jpg',
      sourceUrl: 'https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvc3YxMjkwODUtaW1hZ2Uta3d2dWozcHQuanBn.jpg',
      t: 'Doctor Appointment & Hospital Management System',
      d: 'Book doctor appointments from mobile or web, manage OPD/IPD records, prescriptions, and billing.',
      tech: 'React.js, Java (Android), MySQL', duration: '4–6 days with training',
      modules: ['Patient Android App & Web Portal', 'Doctor Slot & Appointment Booking', 'Digital Prescriptions & Lab Reports', 'Hospital Billing & Admin Dashboard'],
      deliverables: ['Web + Java Android Source', 'MySQL Database', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 18, id: 'vehicle-rental-app', cat: 'Web & Mobile Apps', type: 'App',
      image: '/assets/projects/vehicle-rental-app.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/B5SGRP8EU7.jpg',
      t: 'Vehicle Rental & Booking Application',
      d: 'Rent bikes or cars by hour/day with license upload, availability calendar, and trip billing.',
      tech: 'Flutter / Java (Android), Node.js', duration: '4–5 days with training',
      modules: ['Vehicle Catalog & Hourly/Daily Rates', 'Booking Calendar & Security Deposit', 'Driving License KYC Upload', 'Fleet Maintenance & Trip Logs'],
      deliverables: ['Mobile App + Backend Source', 'Database Schema', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 19, id: 'event-ticketing', cat: 'Web & Mobile Apps', type: 'Web',
      image: '/assets/projects/event-ticketing.jpg',
      sourceUrl: 'https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvaXMxMzkyMi1pbWFnZS1rd3lzZmc2OS5qcGc.jpg',
      t: 'Event Management & Ticket Booking Platform',
      d: 'Publish events, sell tiered passes, generate QR e-tickets, and verify entry at the venue.',
      tech: 'Next.js, Node.js, PostgreSQL', duration: '3–5 days with training',
      modules: ['Event Landing & Seat/Pass Tiers', 'Unique QR Ticket Generation', 'Organizer Check-In Scanner', 'Ticket Sales & Attendee Export'],
      deliverables: ['Full Source Code', 'PostgreSQL Schema', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 20, id: 'online-exam', cat: 'Web & Mobile Apps', type: 'Web',
      image: '/assets/projects/online-exam.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/4TDHSPIMJ6.jpg',
      t: 'Online Examination & Assessment System',
      d: 'Conduct timed MCQ/descriptive tests with question banks, auto-scoring, and result certificates.',
      tech: 'PHP, MySQL, JavaScript', duration: '2–4 days with training',
      modules: ['Timed Exam Engine & Anti-Tab-Switch', 'Randomized Question Bank', 'Instant Scorecard & Leaderboard', 'Faculty Result Analytics'],
      deliverables: ['Full Source Code', 'MySQL .sql Dump', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 21, id: 'ai-resume-screening', cat: 'AI & Machine Learning', type: 'AI',
      image: '/assets/projects/ai-resume-screening.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/N7FUTW0RY5.jpg',
      t: 'AI Resume Screening & Candidate Ranking',
      d: 'Parse PDF/DOCX resumes automatically, extract skills, and rank candidates against job descriptions.',
      tech: 'Python, Django/Flask, NLP', duration: '3–5 days with training',
      modules: ['PDF/DOCX Resume Text Extraction', 'NLP Skill & Keyword Matching', 'Candidate Fit Score & Ranking', 'Recruiter Shortlist Export'],
      deliverables: ['Python AI + Web Dashboard Code', 'Included Resume Dataset', 'Synopsis & IEEE/College Report', 'Viva Presentation PPT']
    },
    {
      no: 22, id: 'ai-support-chatbot', cat: 'AI & Machine Learning', type: 'AI',
      image: '/assets/projects/ai-support-chatbot.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/XX6Z6PRZRM.jpg',
      t: 'AI Customer Support Chatbot',
      d: 'Conversational AI assistant trained on FAQs and product docs with ticket escalation fallback.',
      tech: 'Python, Flask, React.js', duration: '3–5 days with training',
      modules: ['Intent Classification & Context Memory', 'Custom Knowledge Base Loader', 'Embeddable Chat Widget UI', 'Unresolved Query Escalation Log'],
      deliverables: ['Python AI Backend + React UI', 'FAQ Training Dataset', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 23, id: 'ai-document-analyzer', cat: 'AI & Machine Learning', type: 'AI',
      image: '/assets/projects/ai-document-analyzer.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/AB4F938C85.jpg',
      t: 'AI Document Analyzer & Summarizer',
      d: 'Upload lengthy PDFs or reports to extract key entities, bullet summaries, and Q&A insights.',
      tech: 'Python, Django/Flask, NLP', duration: '3–5 days with training',
      modules: ['PDF/Text Ingestion & Chunking', 'Extractive & Abstractive Summary', 'Key Entity & Topic Extraction', 'Document Q&A History'],
      deliverables: ['Full Python + Web App Code', 'Included PDF Corpus', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 24, id: 'ai-student-performance', cat: 'AI & Machine Learning', type: 'AI/ML',
      image: '/assets/projects/ai-student-performance.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/3PQLBTZQPC.jpg',
      t: 'AI-Based Student Performance Prediction',
      d: 'Predict semester grades and dropout risk from attendance, internal marks, and study metrics.',
      tech: 'Python, ML (scikit-learn), Flask', duration: '3–4 days with training',
      modules: ['Data Preprocessing & Feature Importance', 'Regression & Classification Models', 'At-Risk Student Early Warning UI', 'Accuracy & Confusion Matrix Charts'],
      deliverables: ['Training Notebooks + Flask App', 'Student Dataset CSV', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 25, id: 'ai-product-recommendation', cat: 'AI & Machine Learning', type: 'AI/ML',
      image: '/assets/projects/ai-product-recommendation.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/FYBWKNX0L2.jpg',
      t: 'AI Product Recommendation System',
      d: 'Deliver personalized shopping suggestions using collaborative and content-based filtering.',
      tech: 'Python, ML, Django/Flask', duration: '3–5 days with training',
      modules: ['Collaborative & Cosine Similarity Engine', 'Cold-Start Popularity Fallback', 'Storefront Recommendation Widget', 'Precision/Recall Evaluation'],
      deliverables: ['ML Pipeline + Web Store UI', 'Product Interaction Dataset', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 26, id: 'ai-sales-forecasting', cat: 'AI & Machine Learning', type: 'AI/ML',
      image: '/assets/projects/ai-sales-forecasting.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/G3YOGRBLF3.jpg',
      t: 'AI Sales Forecasting & Prediction System',
      d: 'Forecast monthly product demand and revenue trends from historical sales and seasonality.',
      tech: 'Python, ML, Django/Flask', duration: '3–5 days with training',
      modules: ['Time-Series Trend & Seasonality Model', 'CSV Historical Data Upload', 'Interactive Forecast Graph Dashboard', 'RMSE & MAE Error Metrics'],
      deliverables: ['ML Scripts + Dashboard Code', 'Retail Sales Dataset', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 27, id: 'face-recognition-attendance', cat: 'AI & Machine Learning', type: 'AI',
      image: '/assets/projects/face-recognition-attendance.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/FSPLFPQBCZ.jpg',
      t: 'Face Recognition Attendance System',
      d: 'Capture faces from live webcam feeds and log verified student/staff attendance automatically.',
      tech: 'Python, OpenCV, Flask', duration: '3–5 days with training',
      modules: ['Face Detection & Encoding Pipeline', 'Real-Time Webcam Recognition', 'Duplicate-Entry Prevention', 'CSV/Excel Attendance Export'],
      deliverables: ['Python + OpenCV + Flask Code', 'Test Enrollment Images', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 28, id: 'ai-fake-news', cat: 'AI & Machine Learning', type: 'AI/ML',
      image: '/assets/projects/ai-fake-news.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/TBGNSSQV6B.jpg',
      t: 'AI-Based Fake News Detection System',
      d: 'Analyze news headlines and article bodies with NLP to flag misinformation with confidence scores.',
      tech: 'Python, ML, NLP, Flask', duration: '3–4 days with training',
      modules: ['TF-IDF & Text Cleaning Pipeline', 'Passive-Aggressive / Logistic ML Model', 'Real vs. Fake Confidence Meter', 'Model Metrics Dashboard'],
      deliverables: ['Notebooks + Web Checker App', 'Labeled News Dataset', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 29, id: 'ai-image-recognition', cat: 'AI & Machine Learning', type: 'AI/ML',
      image: '/assets/projects/ai-image-recognition.jpg',
      sourceUrl: 'https://cdn.stocksnap.io/img-thumbs/960w/W7RWLHPKX4.jpg',
      t: 'AI Image Recognition & Classification System',
      d: 'Classify uploaded images into custom categories using deep learning CNN transfer learning.',
      tech: 'Python, ML (TensorFlow/CNN), Flask', duration: '3–5 days with training',
      modules: ['CNN / MobileNet Transfer Learning', 'Drag-and-Drop Image Classifier UI', 'Top-3 Class Probability Bars', 'Training Accuracy & Loss Plots'],
      deliverables: ['Model Training Script + Web App', 'Trained Weights & Test Images', 'Synopsis & Project Report', 'Viva Presentation PPT']
    },
    {
      no: 30, id: 'ai-voice-assistant', cat: 'AI & Machine Learning', type: 'AI',
      image: '/assets/projects/ai-voice-assistant.jpg',
      sourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/Alexa_Amazon_Echo_Dot_3rd_Gen_Smart_Speaker_-_Sandstone_Fabric_%28Creative_Commons%29_%2851049189591%29.jpg',
      t: 'AI Voice Assistant & Task Automation System',
      d: 'Execute desktop/web commands, reminders, email triggers, and info lookups via voice input.',
      tech: 'Python, SpeechRecognition, Flask', duration: '3–5 days with training',
      modules: ['Speech-to-Text & TTS Voice Engine', 'Intent Parser for Task Automation', 'Web/App & Reminder Workflows', 'Command History & Control UI'],
      deliverables: ['Python Assistant + Control UI', 'Intent Mapping Config', 'Synopsis & Project Report', 'Viva Presentation PPT']
    }
  ],

  courses: ['BCA', 'MCA', 'B.Tech', 'BE', 'BSc IT', 'MSc IT', 'Diploma IT', 'Other'],

  faqs: [
    {
      q: 'Which students can apply?',
      a: 'BCA, MCA, B.Tech, BE, BSc IT, MSc IT, Diploma IT, and other computer-science or engineering students.'
    },
    {
      q: 'Why is there a ₹11 consultation booking fee?',
      a: 'The nominal ₹11 fee confirms serious enquiries and reserves a 1-on-1 slot with a senior developer. It is 100% adjusted against your package price (or refunded if we cannot match your requirement).'
    },
    {
      q: 'Do you give complete source code and setup help?',
      a: 'Yes. Every package includes complete source code, database files, and installation guidance on your laptop.'
    },
    {
      q: 'How fast will I get my project after confirming?',
      a: 'Ready catalog projects are delivered and configured within 24–72 hours. Custom-built requirements take 4–7 days depending on scope.'
    },
    {
      q: 'Can I choose my own project topic or technology stack?',
      a: 'Yes. Pick from our 30 projects across React.js + Node.js, PHP + MySQL, Python + Django/Flask/ML, Flutter, React Native, Java, or Next.js — or bring your own college-approved topic.'
    },
    {
      q: 'Will a developer explain the code and prepare me for viva?',
      a: 'Yes. In the Developer Support (₹6,999) and Developer + Certificate (₹8,999) packages, our dedicated developer walks you through every module, database table, and likely viva/interview questions.'
    },
    {
      q: 'Do you format PPT and project reports as per college guidelines?',
      a: 'Yes. You get the synopsis, formatted project report (with ER, DFD, and architecture diagrams), and presentation PPT aligned with typical university rubrics.'
    },
    {
      q: 'Do you provide a company internship & completion certificate?',
      a: 'Yes, in the Developer + Certificate (₹8,999) package you receive official Techxsolutions company internship and project completion certificates upon completing the guided walkthrough and evaluation task.'
    }
  ]
};
