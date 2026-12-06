export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;
  if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
    return 'Cannot reach the server. Check your connection and try again.';
  }
  if (err.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  return err.response?.data?.message ?? fallback;
}

/** Copy server field errors ({ field, message }[]) into react-hook-form. Returns true if any were set. */
export function applyServerErrors(err, setError, fieldMap = {}) {
  const details = err?.response?.data?.details;
  if (!Array.isArray(details)) return false;
  let any = false;
  for (const d of details) {
    const name = fieldMap[d.field] ?? d.field;
    if (name) {
      setError(name, { type: 'server', message: d.message });
      any = true;
    }
  }
  return any;
}
