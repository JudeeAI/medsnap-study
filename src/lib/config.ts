export const APP_CONFIG = {
  brandName: 'MedSnap Study',
  handle: '@medsnapdaily',
  // Update social links and contact details here
  siteUrl: 'https://medsnap-study.vercel.app',
  instagramUrl: 'https://instagram.com/medsnapdaily',
  xUrl: 'https://x.com/medsnapdaily',
  tiktokUrl: 'https://www.tiktok.com/@medsnap.daily',
  requestTopicEmail: 'medsnapdaily1@gmail.com',
  requestTopicSubject: 'MedSnap Study — Topic Request',
  requestTopicBody:
    'Hi @medsnapdaily,\n\nI would love to see a new nursing quiz/flashcard topic on:\n\nTopic name:\nKey concepts to cover:\n',
  disclaimer:
    "For education only. Not a substitute for clinical guidelines or your school's materials.",
};

export function getRequestTopicHref(): string {
  const subject = encodeURIComponent(APP_CONFIG.requestTopicSubject);
  const body = encodeURIComponent(APP_CONFIG.requestTopicBody);
  return `mailto:${APP_CONFIG.requestTopicEmail}?subject=${subject}&body=${body}`;
}
