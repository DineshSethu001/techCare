import { useId, useState } from 'react';
import { Star } from 'lucide-react';
import { publicApi } from '@/api/public';
import { getErrorMessage } from '@/utils/errors';
import { cn } from '@/utils/cn';
import { Alert, Button, Textarea } from '@/components/ui';

export default function ReviewForm({ requestId, contact, onDone }) {
  const id = useId();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Choose a rating from 1 to 5 stars');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await publicApi.createReview({
        requestId,
        contact,
        rating,
        comment: comment.trim() || undefined,
      });
      onDone(res.message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const shown = hover || rating;
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <fieldset>
        <legend className="text-sm font-medium text-ink">How did we do?</legend>
        <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n}>
              <input
                type="radio"
                name={`${id}-rating`}
                id={`${id}-${n}`}
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="peer sr-only"
              />
              <label
                htmlFor={`${id}-${n}`}
                onMouseEnter={() => setHover(n)}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl peer-focus-visible:ring-2 peer-focus-visible:ring-primary"
              >
                <Star
                  size={28}
                  aria-hidden="true"
                  className={cn(
                    'transition-colors',
                    n <= shown ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#C9D3E5]',
                  )}
                />
                <span className="sr-only">
                  {n} star{n > 1 ? 's' : ''}
                </span>
              </label>
            </span>
          ))}
        </div>
      </fieldset>
      <Textarea
        label="Comment (optional)"
        rows={3}
        maxLength={1000}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={busy}>
        Submit review
      </Button>
    </form>
  );
}
