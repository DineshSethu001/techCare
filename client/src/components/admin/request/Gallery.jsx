import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Button, Modal } from '@/components/ui';

export default function Gallery({ images }) {
  const [index, setIndex] = useState(-1);
  if (!images?.length) return <p className="text-sm text-muted">No photos attached.</p>;
  const current = images[index];
  const go = (d) => setIndex((i) => (i + d + images.length) % images.length);

  return (
    <>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {images.map((img, i) => (
          <li key={img.publicId}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="block aspect-square w-full overflow-hidden rounded-xl border border-line bg-white hover:opacity-90"
              aria-label={`Open photo ${i + 1} of ${images.length}`}
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <Modal
        open={index >= 0}
        onClose={() => setIndex(-1)}
        title={`Photo ${index + 1} of ${images.length}`}
        size="xl"
        footer={
          <>
            <Button href={current?.url} target="_blank" rel="noopener noreferrer" variant="ghost">
              <ExternalLink size={16} aria-hidden="true" /> Open original
            </Button>
            {images.length > 1 && (
              <>
                <Button variant="outline" onClick={() => go(-1)}>
                  <ChevronLeft size={16} aria-hidden="true" /> Previous
                </Button>
                <Button variant="outline" onClick={() => go(1)}>
                  Next <ChevronRight size={16} aria-hidden="true" />
                </Button>
              </>
            )}
          </>
        }
      >
        {current && (
          <img
            src={current.url}
            alt={`Customer attachment ${index + 1} of ${images.length}`}
            className="mx-auto max-h-[65vh] w-auto rounded-xl"
          />
        )}
      </Modal>
    </>
  );
}
