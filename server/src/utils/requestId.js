import crypto from 'node:crypto';

// No 0/O/1/I so IDs can be read out over the phone without confusion.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** TC-YYMMDD-XXXX, e.g. TC-261206-K7QM */
export function generateRequestId(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  let suffix = '';
  for (let i = 0; i < 4; i += 1) suffix += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return `TC-${yy}${mm}${dd}-${suffix}`;
}
