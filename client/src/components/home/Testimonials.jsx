import { MessageSquareQuote, Star } from 'lucide-react';
import { publicApi } from '@/api/public';
import { useAsync } from '@/hooks/useAsync';
import { formatDate } from '@/utils/format';
import { SectionHeading } from '@/components/layout/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import Skeleton from '@/components/ui/Skeleton';
import Badge from '@/components/ui/Badge';
import GoogleReviewButton from '@/components/ui/GoogleReviewButton';

export function Stars({ rating, size = 16 }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          aria-hidden="true"
          className={n <= rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'fill-line text-line'}
        />
      ))}
    </span>
  );
}

export default function Testimonials() {
  const { data: reviews, error, loading, reload } = useAsync(() => publicApi.reviews(), []);

  return (
    <section
      className="border-y border-line bg-white py-16 sm:py-20"
      aria-labelledby="reviews-title"
    >
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="reviews-title"
            eyebrow="Reviews"
            title="What customers say"
            description="Reviews come from customers whose requests we completed."
          />
          <GoogleReviewButton className="self-start sm:self-auto" />
        </div>
        <div className="mt-10">
          {loading && (
            <ul className="grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Loading reviews">
              {[0, 1, 2].map((i) => (
                <li key={i} className="card space-y-3 p-6">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="mt-4 h-4 w-28" />
                </li>
              ))}
            </ul>
          )}
          {!loading && error && (
            <div className="card">
              <ErrorState
                compact
                error={error}
                onRetry={reload}
                title="Reviews could not be loaded"
              />
            </div>
          )}
          {!loading && !error && reviews?.length === 0 && (
            <div className="card">
              <EmptyState
                compact
                icon={MessageSquareQuote}
                title="No reviews yet"
                description="Reviews from customers will appear here once their requests are completed."
              />
            </div>
          )}
          {!loading && !error && reviews?.length > 0 && (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <figure className="card flex h-full flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <Stars rating={r.rating} />
                      {r.sample && <Badge tone="amber">Sample review</Badge>}
                    </div>
                    <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink">
                      {r.comment ? (
                        `“${r.comment}”`
                      ) : (
                        <span className="text-muted">Rated {r.rating} out of 5.</span>
                      )}
                    </blockquote>
                    <figcaption className="mt-5 border-t border-line pt-4 text-sm">
                      <span className="font-semibold text-ink">{r.name}</span>
                      <span className="block text-muted-soft">
                        {[r.service, formatDate(r.createdAt)].filter(Boolean).join(' · ')}
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
