export const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Add the shop's profile addresses here to show their icons in the footer.
export const SOCIAL_LINKS = [
  { name: 'Facebook', icon: '📱', url: '' },
  { name: 'Instagram', icon: '📸', url: '' },
  { name: 'Twitter', icon: '🐦', url: '' }
];

// Google, Facebook and Apple login aren't connected yet, so their buttons are
// hidden. Set this to true once the backend supports them.
export const SHOW_SOCIAL_LOGIN = false;
