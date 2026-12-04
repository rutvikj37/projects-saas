/**
 * Ad → page message match.
 * Pick a variant with ?v=<key> in the ad URL, or put the key anywhere in utm_content
 * (e.g. utm_content=bca_reel_1). Unknown / missing keys fall back to "default".
 */
export const HEADLINE_VARIANTS = {
  default: {
    badge: 'BCA · MCA · B.TECH · BE · BSC IT · DIPLOMA',
    title: 'Your Final Year Project, ',
    accent: 'Ready for Viva.',
    sub: 'Working source code, report, PPT and a real developer who explains every line, so you can answer your examiner with confidence.'
  },
  deadline: {
    badge: 'SUBMISSION DEADLINE CLOSE?',
    title: 'Deadline Close? Get a Working Project ',
    accent: 'in 24–72 Hours.',
    sub: 'Ready projects set up on your laptop with source code, report and PPT, plus a developer to explain it before your viva.'
  },
  bca: {
    badge: 'FOR BCA · BSC IT STUDENTS',
    title: 'BCA Final Year Project with ',
    accent: 'Code, Report & PPT.',
    sub: 'PHP/MySQL, React and Python projects your college accepts, set up on your laptop and explained line by line.'
  },
  mca: {
    badge: 'FOR MCA · MSC IT STUDENTS',
    title: 'MCA Project That Impresses ',
    accent: 'Your External Examiner.',
    sub: 'MERN, Next.js, Django and AI/ML projects with architecture docs, report, PPT and mock viva prep.'
  },
  btech: {
    badge: 'FOR B.TECH · BE STUDENTS',
    title: 'B.Tech / BE Final Year Project, ',
    accent: 'Built & Explained.',
    sub: 'Web + mobile and AI/ML projects with report, PPT and a developer who prepares you for technical viva questions.'
  },
  hinglish: {
    badge: 'BCA · MCA · B.TECH · BE · BSC IT · DIPLOMA',
    title: 'Final Year Project Pending? ',
    accent: 'Viva ki Tension Khatam.',
    sub: 'Working code + Report + PPT ready, aur ek real developer jo har line samjhayega, taaki viva mein confidently answer de sako.'
  },
  ai: {
    badge: 'AI / ML FINAL YEAR PROJECTS',
    title: 'Real AI/ML Project with ',
    accent: 'Python Code & Datasets.',
    sub: 'Resume screening, face recognition, fake news detection and more, with the model logic explained before your review.'
  }
};

export function pickVariant(search) {
  try {
    const sp = new URLSearchParams(search);
    const direct = (sp.get('v') || '').toLowerCase();
    if (HEADLINE_VARIANTS[direct]) return { key: direct, ...HEADLINE_VARIANTS[direct] };
    const content = (sp.get('utm_content') || sp.get('utm_campaign') || '').toLowerCase();
    const hit = Object.keys(HEADLINE_VARIANTS).find((k) => k !== 'default' && content.includes(k));
    if (hit) return { key: hit, ...HEADLINE_VARIANTS[hit] };
  } catch {
    // fall through
  }
  return { key: 'default', ...HEADLINE_VARIANTS.default };
}
