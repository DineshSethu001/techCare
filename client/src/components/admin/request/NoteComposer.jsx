import { useState } from 'react';
import { Button, Textarea } from '@/components/ui';
import { getErrorMessage } from '@/utils/errors';
import { formatDateTime } from '@/utils/format';

/** Composer for "Update for customer" (public) and "Internal remark" (staff only). */
export default function NoteComposer({ label, hint, tone, buttonLabel, onSubmit, placeholder }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (text.trim().length < 2) {
      setError('Write a message first');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(text.trim());
      setText('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Textarea
        label={label}
        hint={hint}
        tone={tone}
        rows={3}
        maxLength={2000}
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        error={error}
      />
      <Button
        type="submit"
        size="sm"
        variant={tone === 'internal' ? 'outline' : 'secondary'}
        loading={busy}
      >
        {buttonLabel}
      </Button>
    </form>
  );
}

export function NoteList({ notes, tone, empty }) {
  if (!notes?.length) return <p className="text-sm text-muted-soft">{empty}</p>;
  return (
    <ul className="space-y-3">
      {[...notes].reverse().map((n) => (
        <li
          key={n._id ?? n.at}
          className={
            tone === 'internal'
              ? 'rounded-xl border border-[#F2D58A] bg-warning-bg/60 p-3'
              : 'rounded-xl border border-line bg-white p-3'
          }
        >
          <p className="whitespace-pre-line text-sm text-ink">{n.text}</p>
          <p className="mt-1 text-xs text-muted">
            {n.by?.name ?? 'Staff'} · {formatDateTime(n.at)}
          </p>
        </li>
      ))}
    </ul>
  );
}
