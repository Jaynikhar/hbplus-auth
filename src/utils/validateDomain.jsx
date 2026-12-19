import { ALLOWED_DOMAIN } from '../config/constants';

/**
 * Returns true only if the email belongs to the allowed domain.
 * The "@" is included so "fake@evilhbplus.fit" does not pass.
 */
export const isAllowedEmail = (email) => {
  if (!email) return false;
  return email.trim().toLowerCase().endsWith(`@${ALLOWED_DOMAIN}`);
};