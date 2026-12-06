import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function RequestSuccess({ requestId, mobile, onReset }) {
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(requestId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the ID is visible to copy by hand */
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card mx-auto max-w-xl p-6 text-center sm:p-10"
    >
      <CheckCircle2 size={56} className="mx-auto text-success" aria-hidden="true" />
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-2xl font-bold focus:outline-none sm:text-3xl"
      >
        Request received
      </h2>
      <p className="mt-2 text-muted">
        Save your request ID. You will need it with your mobile number to track progress.
      </p>

      <div className="mt-6 rounded-2xl border border-primary/20 bg-primary-light px-4 py-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-text">
          Your request ID
        </p>
        <p
          className="mt-1 select-all font-display text-3xl font-bold tracking-wide text-ink"
          aria-live="polite"
        >
          {requestId}
        </p>
        <Button variant="ghost" size="sm" onClick={copy} className="mt-2">
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy ID'}
        </Button>
      </div>

      <p className="mt-5 text-sm text-muted">
        A technician will review your request and contact you. You will see a quote before any work
        starts.
      </p>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Button
          size="lg"
          onClick={() =>
            navigate('/track', { state: { requestId, contact: mobile, autoSubmit: true } })
          }
        >
          Track this request
        </Button>
        <Button size="lg" variant="outline" onClick={onReset}>
          New request
        </Button>
      </div>
    </motion.div>
  );
}
