export const ALLOWED_DOMAIN = process.env.EXPO_PUBLIC_ALLOWED_DOMAIN ;

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

export const ERROR_MESSAGES = {
  DOMAIN_RESTRICTED:
    'Access restricted. Please login using your official domain email.',
  LOGIN_FAILED: 'Login failed. Please try again.',
  POPUP_CLOSED: 'Login was cancelled.',
};

export const COLORS = {
  primary: '#4F46E5',
  primaryDark: '#4338CA',
  background: '#F3F4F6',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  errorBg: '#FEF2F2',
  errorText: '#B91C1C',
  success: '#059669',
};