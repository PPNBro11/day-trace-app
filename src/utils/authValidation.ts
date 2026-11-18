export const MIN_PASSWORD_LENGTH = 8;
export const MAX_NAME_LENGTH = 60;
export const MAX_EMAIL_LENGTH = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value: string): string | null {
  const email = value.trim();

  if (email.length === 0) {
    return "Enter your email address.";
  }

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return "That email address doesn't look right.";
  }

  return null;
}

export function validatePassword(value: string): string | null {
  if (value.length === 0) {
    return "Enter your password.";
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  return null;
}

export function validateLoginPassword(value: string): string | null {
  if (value.length === 0) {
    return "Enter your password.";
  }

  return null;
}

export function validateFirstName(value: string): string | null {
  const name = value.trim();

  if (name.length === 0) {
    return "Enter your first name.";
  }

  if (name.length > MAX_NAME_LENGTH) {
    return `Keep it under ${MAX_NAME_LENGTH} characters.`;
  }

  return null;
}

export function validateLastName(value: string): string | null {
  if (value.trim().length > MAX_NAME_LENGTH) {
    return `Keep it under ${MAX_NAME_LENGTH} characters.`;
  }

  return null;
}
