const env = import.meta.env;

function read(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export const FEEDBACK_WEBHOOK_URL = read(env.VITE_FEEDBACK_WEBHOOK_URL);
export const CONTACT_EMAIL = read(env.VITE_CONTACT_EMAIL);
export const DONATE_URL = read(env.VITE_DONATE_URL);
export const DONATE_MODE: 'notify' | 'kofi' =
  read(env.VITE_DONATE_MODE) === 'kofi' ? 'kofi' : 'notify';
