import { useState } from 'react';
import { ExternalLink, Star } from 'lucide-react';
import { publicApi } from '@/api/public';
import { useAsync } from '@/hooks/useAsync';
import { formatDate } from '@/utils/format';
import { googleReviews as copiedGoogleReviews, site as siteInfo } from '@/data/site';
import { SectionHeading } from '@/components/layout/PageHeader';
import ErrorState from '@/components/ui/ErrorState';
import Skeleton from '@/components/ui/Skeleton';
import Badge from '@/components/ui/Badge';
import GoogleReviewButton, { GoogleG } from '@/components/ui/GoogleReviewButton';

const MAX_CARDS = 9;

export function Stars({ rating, size = 16 }) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          aria-hidden="true"
          className={n <= rounded ? 'fill-[#F59E0B] text-[#F59E0B]' : 'fill-line text-line'}
        />
      ))}
    </span>
  );
}

function Avatar({ name, src }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      <img
        src={src}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-light text-sm font-semibold text-primary-text"
    >
      {name?.[0]?.toUpperCase() ?? '?'}
    </span>
  );
}

/** Overall Google rating, e.g. "4.8 ★★★★★ · 23 reviews on Google". */
function GoogleSummary({ data }) {
  if (data.rating == null) return null;
  return (
    <div className="card mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
      <GoogleG size={24} />
      <span className="text-2xl font-bold text-ink">{data.rating.toFixed(1)}</span>
      <Stars rating={data.rating} size={18} />
      <span className="text-sm text-muted">
        {data.total.toLocaleString()} {data.total === 1 ? 'review' : 'reviews'} on Google
      </span>
      {data.mapsUrl && (
        <a
          href={data.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-primary-text hover:underline"
        >
          See all on Google
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(opens Google Maps in a new tab)</span>
        </a>
      )}
    </div>
  );
}

function GoogleReviewCard({ r }) {
  const name = r.authorUrl ? (
    <a
      href={r.authorUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-ink hover:underline"
    >
      {r.author}
    </a>
  ) : (
    <span className="font-semibold text-ink">{r.author}</span>
  );

  return (
    <figure className="card flex h-full flex-col p-6">
      <div className="flex items-center justify-between gap-2">
        <Stars rating={r.rating} />
        <span className="inline-flex items-center gap-1 text-xs text-muted-soft">
          <GoogleG size={14} />
          Google
        </span>
      </div>
      <blockquote className="mt-4 flex-1 whitespace-pre-line text-[15px] leading-relaxed text-ink">
        {r.comment ? (
          <span className="line-clamp-6">{`“${r.comment}”`}</span>
        ) : (
          <span className="text-muted">Rated {r.rating} out of 5.</span>
        )}
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4 text-sm">
        <Avatar name={r.author} src={r.authorPhoto} />
        <span className="min-w-0">
          {name}
          <span className="block text-muted-soft">
            {r.reviewUrl ? (
              <a
                href={r.reviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {r.relativeTime || formatDate(r.publishedAt)}
              </a>
            ) : (
              r.relativeTime || formatDate(r.publishedAt)
            )}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function SiteReviewCard({ r }) {
  return (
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
      <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4 text-sm">
        <Avatar name={r.name} />
        <span className="min-w-0">
          <span className="font-semibold text-ink">{r.name}</span>
          <span className="block text-muted-soft">
            {[r.service, formatDate(r.createdAt)].filter(Boolean).join(' · ')}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function Testimonials() {
  const site = useAsync(() => publicApi.reviews(), []);
  const google = useAsync(() => publicApi.googleReviews(), []);

  const g = google.data?.enabled ? google.data : null;
  const googleReviews = g?.reviews?.length
    ? g.reviews
    : copiedGoogleReviews.map((r, i) => ({
        id: `copied-${i}`,
        reviewUrl: siteInfo.googleMapsReviewsUrl,
        ...r,
      }));
  const siteReviews = site.data ?? [];

  const cards = [
    ...googleReviews.map((r) => ({ key: `g-${r.id}`, node: <GoogleReviewCard r={r} /> })),
    ...siteReviews.map((r) => ({ key: `s-${r.id}`, node: <SiteReviewCard r={r} /> })),
  ].slice(0, MAX_CARDS);

  const loading = site.loading && google.loading;
  const stillLoading = site.loading || google.loading;
  // Only show an error when nothing at all could be shown.
  const failed = !stillLoading && site.error && cards.length === 0;

  const retry = () => {
    site.reload();
    if (google.error) google.reload();
  };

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
            description={
              g
                ? 'Reviews from Google and from customers whose requests we completed.'
                : 'Reviews come from customers whose requests we completed.'
            }
          />
          <GoogleReviewButton className="self-start sm:self-auto" href={g?.writeReviewUrl} />
        </div>
        <div className="mt-10">
          {g ? (
            <GoogleSummary data={g} />
          ) : (
            !google.loading &&
            siteInfo.googleMapsReviewsUrl && (
              <div className="card mb-6 flex flex-wrap items-center gap-3 px-5 py-4">
                <GoogleG size={24} />
                <span className="text-sm text-muted">See what customers say about us on Google.</span>
                <a
                  href={siteInfo.googleMapsReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-primary-text hover:underline"
                >
                  Read our reviews on Google
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only">(opens Google Maps in a new tab)</span>
                </a>
              </div>
            )
          )}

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
          {failed && (
            <div className="card">
              <ErrorState
                compact
                error={site.error}
                onRetry={retry}
                title="Reviews could not be loaded"
              />
            </div>
          )}
          {!loading && cards.length > 0 && (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {cards.map((c) => (
                <li key={c.key}>{c.node}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
