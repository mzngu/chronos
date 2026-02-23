export function validateInput(
  label: string,
  value: string, 
  required: boolean = true,
  isEmail: boolean = false, 
  minLength: number = 0
): string | null {

  if(required && !value.trim()) {
    return `${label} is required`
  }
  
  
  if (value && value.length < minLength) {
    return `${label} must be at least ${minLength} characters`;
  }


  if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "invalid email format.";
  }

  const sqlInjectionPattern = /('|--|;|\/\*|\*\/|xp_|exec|select|insert|drop|update|delete)/i;
  if (sqlInjectionPattern.test(value)) {
    return `Invalid characters detected for ${label}.`;
  }

  return null;
}


export function validateFrenchPhone(
  label: string,
  value: string,
  required: boolean = true
): string | null {
  // required check
  if (required && !value?.trim()) {
    return `${label} is required`;
  }
  if (!value) return null;

  const trimmed = value.trim();

  // SQL-injection
  const sqlInjectionPattern = /('|--|;|\/\*|\*\/|xp_|exec|select|insert|drop|update|delete)/i;
  if (sqlInjectionPattern.test(trimmed)) {
    return `Invalid characters detected for ${label}.`;
  }

  const normalized = trimmed.replace(/[\s.\-\u00A0()]/g, '');

  // phone patterns
  const nationalPattern = /^0[1-9]\d{8}$/;          // e.g. 01xxxxxxxx
  const plus33Pattern    = /^\+33[1-9]\d{8}$/;      // e.g. +331xxxxxxxx
  const zeroZero33Pattern= /^0033[1-9]\d{8}$/;      // e.g. 00331xxxxxxxx

  if (
    nationalPattern.test(normalized) ||
    plus33Pattern.test(normalized) ||
    zeroZero33Pattern.test(normalized)
  ) {
    return null; // valid
  }

  return `${label} must be a valid French phone number (examples: 01 23 45 67 89, +33 1 23 45 67 89, 0033 1 23 45 67 89).`;
}
