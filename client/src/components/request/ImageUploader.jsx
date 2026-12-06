import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export const MAX_FILES = 5;
export const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUploader({ files, onChange, disabled }) {
  const id = useId();
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const previews = useMemo(
    () => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })),
    [files],
  );
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  function add(list) {
    const incoming = [...list];
    const problems = [];
    const accepted = [];
    for (const f of incoming) {
      if (!TYPES.includes(f.type)) problems.push(`${f.name}: only JPG, PNG or WebP`);
      else if (f.size > MAX_SIZE) problems.push(`${f.name}: larger than 5 MB`);
      else accepted.push(f);
    }
    const room = MAX_FILES - files.length;
    if (accepted.length > room)
      problems.push(`Only ${MAX_FILES} photos allowed; extra files were skipped`);
    setError(problems.join('. '));
    if (accepted.length && room > 0) onChange([...files, ...accepted.slice(0, room)]);
  }

  const remove = (i) => {
    setError('');
    onChange(files.filter((_, idx) => idx !== i));
  };

  const full = files.length >= MAX_FILES;

  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-medium text-ink">
        Photos <span className="font-normal text-muted-soft">(optional)</span>
      </p>
      <p id={`${id}-hint`} className="mt-0.5 text-xs text-muted-soft">
        Up to {MAX_FILES} images · JPG, PNG or WebP · 5 MB each
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !full) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled && !full) add(e.dataTransfer.files);
        }}
        className={cn(
          'mt-2 rounded-card border-2 border-dashed p-4 transition-colors',
          dragging ? 'border-primary bg-primary-light/50' : 'border-line bg-page/50',
        )}
      >
        <ul
          className="grid grid-cols-3 gap-3 xs:grid-cols-4 sm:grid-cols-5"
          aria-label="Selected photos"
        >
          {previews.map((p, i) => (
            <li
              key={p.url}
              className="relative aspect-square overflow-hidden rounded-xl border border-line bg-white"
            >
              <img
                src={p.url}
                alt={`Selected file ${i + 1}: ${p.file.name}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                disabled={disabled}
                aria-label={`Remove ${p.file.name}`}
                className="absolute right-0 top-0 inline-flex h-11 w-11 items-start justify-end p-1.5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy/80 text-white hover:bg-danger">
                  <X size={14} aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
          {!full && (
            <li className="aspect-square">
              <label
                htmlFor={id}
                className={cn(
                  'flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-line bg-white text-center text-xs font-medium text-primary-text hover:border-primary',
                  disabled && 'pointer-events-none opacity-60',
                )}
              >
                <ImagePlus size={22} aria-hidden="true" />
                Add photo
              </label>
            </li>
          )}
        </ul>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled || full}
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
          className="sr-only"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = '';
          }}
        />
        <p className="mt-3 hidden text-xs text-muted-soft sm:block">
          You can also drag and drop images here.
        </p>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
