export function evaluatePasswordStrength(password = '') {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  let label = 'Weak';
  if (score >= 4) label = 'Strong';
  else if (score === 3) label = 'Medium';

  return {
    checks,
    score,
    label,
    isValid: checks.length && checks.upper && checks.lower && checks.number,
  };
}

export function isValidPakPhone(phone = '') {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+92|0)?3\d{9}$/.test(cleaned);
}

export function validateListingImageFile(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
  const maxBytes = 5 * 1024 * 1024; // 5 MB limit per file
  if (!allowed.includes(file.type)) {
    return 'Only JPG and PNG image files are allowed.';
  }
  if (file.size > maxBytes) {
    return 'Each image must be 5 MB or smaller.';
  }
  return null;
}
