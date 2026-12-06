import { cn } from '@/utils/cn';
import Spinner from './Spinner';

/**
 * columns: [{ key, header, render?(row), className?, headerClassName? }]
 * On small screens, pass `renderMobile(row)` to show stacked cards instead of a scrolling table.
 */
export default function Table({
  columns,
  rows = [],
  rowKey = (r) => r._id,
  onRowClick,
  loading,
  empty,
  caption,
  renderMobile,
  className,
}) {
  const clickable = Boolean(onRowClick);

  if (loading && !rows.length) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size={28} />
      </div>
    );
  }
  if (!rows.length) return empty ?? null;

  return (
    <div
      className={cn('relative', loading && 'opacity-60 transition-opacity', className)}
      aria-busy={loading || undefined}
    >
      {renderMobile && (
        <ul className="divide-y divide-line md:hidden">
          {rows.map((r) => (
            <li key={rowKey(r)}>{renderMobile(r)}</li>
          ))}
        </ul>
      )}
      <div className={cn('relative overflow-x-auto', renderMobile && 'hidden md:block')}>
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line bg-page/60">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted',
                    c.headerClassName,
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={clickable ? () => onRowClick(row) : undefined}
                className={cn(
                  'bg-white transition-colors',
                  clickable && 'cursor-pointer hover:bg-primary-light/40',
                )}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn('px-4 py-3 align-middle text-ink', c.className)}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
