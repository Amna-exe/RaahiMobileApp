export interface Plan {
  name: string;
  /** Only a plan that works today may be marked available. */
  available: boolean;
  features: string[];
}

/**
 * Nothing is locked and nothing is sold. When the extra goes on sale, everything
 * that is free today must stay free. See docs/BUSINESS_MODEL.md.
 */
export const PLANS: Plan[] = [
  {
    name: 'Free plan',
    available: true,
    features: [
      'Practice by topic',
      'Explanations in English and Urdu',
      'Bookmarks and My mistakes',
      'Basic progress and readiness',
      'Practice mock test',
      'Road sign questions',
    ],
  },
  {
    name: 'Raahi Extra',
    available: false,
    features: [
      'More full-length mock tests',
      'A larger question bank, checked by a qualified person',
      'Detailed mastery for each topic',
    ],
  },
];
