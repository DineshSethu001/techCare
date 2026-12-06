import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';

const SIDES = {
  right: {
    panel: 'right-0 top-0 h-full w-full sm:max-w-xl lg:max-w-2xl',
    from: { x: '100%' },
  },
  top: {
    panel: 'left-0 right-0 top-0 max-h-[90vh] w-full rounded-b-card-lg',
    from: { y: '-100%' },
  },
};

function DrawerBody({ onClose, title, side, children, header, navy, labelledBy }) {
  const ref = useRef(null);
  const titleId = useId();
  useFocusTrap(ref, true, onClose);
  useLockBodyScroll(true);
  const s = SIDES[side];

  return (
    <div className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 bg-navy/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? titleId}
        tabIndex={-1}
        className={cn(
          'absolute flex flex-col shadow-lift',
          navy ? 'on-navy bg-navy text-onnavy' : 'bg-page',
          s.panel,
        )}
        initial={s.from}
        animate={{ x: 0, y: 0 }}
        exit={s.from}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {header ?? (
          <div
            className={cn(
              'flex items-center justify-between gap-3 border-b px-5 py-3',
              navy ? 'border-navy-line' : 'border-line bg-white',
            )}
          >
            <h2 id={titleId} className="truncate text-lg font-semibold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className={cn(
                'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                navy ? 'text-onnavy hover:bg-navy-card' : 'text-muted hover:bg-page hover:text-ink',
              )}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </motion.aside>
    </div>
  );
}

export default function Drawer({ open, onClose, side = 'right', ...props }) {
  return createPortal(
    <AnimatePresence>
      {open && <DrawerBody onClose={onClose} side={side} {...props} />}
    </AnimatePresence>,
    document.body,
  );
}
