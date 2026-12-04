export const APP_CONFIG = {
  brandName: 'MedSnap Study',
  handle: '@medsnapdaily',
  // Update these placeholder URLs and email with your live links
  siteUrl: 'https://medsnap-study.vercel.app',
  instagramUrl: 'https://instagram.com/medsnapdaily',
  xUrl: 'https://x.com/medsnapdaily',
  requestTopicEmail: 'medsnapdaily@example.com',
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
