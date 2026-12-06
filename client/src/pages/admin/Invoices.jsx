import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, ExternalLink, FileText, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Spinner,
  Table,
} from '@/components/ui';
import { formatDate, formatMoney } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const emptyItem = () => ({ description: '', quantity: 1, unitPrice: '' });

function NewInvoiceModal({ open, onClose, presetRequest, onCreated }) {
  const eligible = useAsync(
    () => (open ? adminApi.eligibleInvoices() : Promise.resolve([])),
    [open],
  );
  const [requestId, setRequestId] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [taxRate, setTaxRate] = useState('0');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const selected = eligible.data?.find((r) => r._id === requestId);

  useEffect(() => {
    if (!open) return;
    setRequestId(presetRequest ?? '');
    setTaxRate('0');
    setError('');
  }, [open, presetRequest]);

  useEffect(() => {
    if (!selected) return;
    setItems([
      {
        description: selected.serviceName || selected.category,
        quantity: 1,
        unitPrice: selected.charges?.final ?? selected.charges?.quoted ?? '',
      },
    ]);
  }, [selected]);

  const totals = useMemo(() => {
    const subtotal = round2(
      items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0),
    );
    const tax = round2((subtotal * (Number(taxRate) || 0)) / 100);
    return { subtotal, tax, total: round2(subtotal + tax) };
  }, [items, taxRate]);

  const setItem = (i, k, v) =>
    setItems((list) => list.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)));

  const submit = async (e) => {
    e.preventDefault();
    if (!requestId) return setError('Choose a completed request');
    if (
      items.some(
        (i) =>
          !i.description.trim() ||
          !(Number(i.quantity) >= 1) ||
          i.unitPrice === '' ||
          Number(i.unitPrice) < 0,
      )
    ) {
      return setError('Every line needs a description, a quantity of at least 1 and a price');
    }
    setBusy(true);
    setError('');
    try {
      const invoice = await adminApi.createInvoice({
        request: requestId,
        taxRate: Number(taxRate) || 0,
        items: items.map((i) => ({
          description: i.description.trim(),
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
        })),
      });
      onCreated(invoice);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="New invoice"
      description="Invoices can be created for completed requests."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="invoice-form" loading={busy}>
            Create invoice
          </Button>
        </>
      }
    >
      {eligible.loading ? (
        <div className="flex justify-center py-8">
          <Spinner />
        </div>
      ) : eligible.error ? (
        <ErrorState compact error={eligible.error} onRetry={eligible.reload} />
      ) : !eligible.data?.length ? (
        <EmptyState
          compact
          icon={FileText}
          title="Nothing to invoice"
          description="Completed requests without an invoice will appear here."
        />
      ) : (
        <form id="invoice-form" onSubmit={submit} className="space-y-5">
          <Select
            label="Completed request"
            required
            placeholder="Choose a request"
            value={requestId}
            onChange={(e) => setRequestId(e.target.value)}
            options={eligible.data.map((r) => ({
              value: r._id,
              label: `${r.requestId} · ${r.snapshot.name} · ${r.serviceName || r.category}`,
            }))}
          />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Line items</legend>
            <ul className="space-y-3">
              {items.map((it, i) => (
                <li
                  key={i}
                  className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_80px_120px_44px] sm:items-end sm:border-0 sm:p-0"
                >
                  <Input
                    label={i === 0 ? 'Description' : undefined}
                    aria-label={`Line ${i + 1} description`}
                    value={it.description}
                    onChange={(e) => setItem(i, 'description', e.target.value)}
                  />
                  <Input
                    label={i === 0 ? 'Qty' : undefined}
                    aria-label={`Line ${i + 1} quantity`}
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={it.quantity}
                    onChange={(e) => setItem(i, 'quantity', e.target.value)}
                  />
                  <Input
                    label={i === 0 ? 'Unit price' : undefined}
                    aria-label={`Line ${i + 1} unit price`}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={it.unitPrice}
                    onChange={(e) => setItem(i, 'unitPrice', e.target.value)}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setItems((l) => l.filter((_, idx) => idx !== i))}
                    disabled={items.length === 1}
                    aria-label={`Remove line ${i + 1}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setItems((l) => [...l, emptyItem()])}
              disabled={items.length >= 50}
            >
              <Plus size={14} aria-hidden="true" /> Add line
            </Button>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-[160px_1fr] sm:items-end">
            <Input
              label="Tax rate (%)"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
            />
            <dl className="space-y-1 rounded-xl bg-page p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd>{formatMoney(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Tax</dt>
                <dd>{formatMoney(totals.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-1 font-semibold">
                <dt>Total</dt>
                <dd>{formatMoney(totals.total)}</dd>
              </div>
            </dl>
          </div>
          {error && <Alert>{error}</Alert>}
        </form>
      )}
    </Modal>
  );
}

export default function Invoices() {
  useDocumentTitle('Invoices');
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAsync(
    () => adminApi.invoices({ page, limit: 20 }),
    [page],
  );
  const preset = params.get('new');
  const [open, setOpen] = useState(Boolean(preset));

  const close = () => {
    setOpen(false);
    if (preset) setParams({}, { replace: true });
  };

  return (
    <>
      <AdminPageHeader
        title="Invoices"
        description="Generate PDF invoices for completed requests."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={18} aria-hidden="true" /> New invoice
          </Button>
        }
      />
      <Card padded={false}>
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : (
          <>
            <Table
              caption="Invoices"
              loading={loading}
              rows={data?.items ?? []}
              empty={
                <EmptyState
                  icon={FileText}
                  title="No invoices yet"
                  description="Create one from a completed request."
                />
              }
              columns={[
                {
                  key: 'invoiceNo',
                  header: 'Invoice',
                  render: (i) => <span className="font-display font-semibold">{i.invoiceNo}</span>,
                },
                {
                  key: 'issuedAt',
                  header: 'Issued',
                  className: 'whitespace-nowrap text-muted',
                  render: (i) => formatDate(i.issuedAt),
                },
                { key: 'request', header: 'Request', render: (i) => i.request?.requestId ?? '—' },
                {
                  key: 'customer',
                  header: 'Customer',
                  render: (i) => i.request?.snapshot?.name ?? '—',
                },
                {
                  key: 'total',
                  header: 'Total',
                  className: 'whitespace-nowrap font-semibold tabular-nums',
                  render: (i) => formatMoney(i.total),
                },
                {
                  key: 'pdf',
                  header: <span className="sr-only">PDF</span>,
                  render: (i) => (
                    <span className="flex gap-1">
                      <Button
                        href={i.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="ghost"
                        size="sm"
                        aria-label={`View ${i.invoiceNo} PDF`}
                      >
                        <ExternalLink size={16} aria-hidden="true" /> View
                      </Button>
                      <Button
                        href={`${i.pdfUrl}?download=1`}
                        variant="ghost"
                        size="sm"
                        aria-label={`Download ${i.invoiceNo} PDF`}
                      >
                        <Download size={16} aria-hidden="true" />
                      </Button>
                    </span>
                  ),
                },
              ]}
              renderMobile={(i) => (
                <div className="flex items-center justify-between gap-3 px-4 py-4">
                  <div className="min-w-0">
                    <p className="font-display font-semibold">{i.invoiceNo}</p>
                    <p className="truncate text-sm text-muted">
                      {i.request?.requestId} · {i.request?.snapshot?.name}
                    </p>
                    <p className="text-sm font-semibold">{formatMoney(i.total)}</p>
                  </div>
                  <Button
                    href={i.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    size="sm"
                    aria-label={`View ${i.invoiceNo} PDF`}
                  >
                    PDF
                  </Button>
                </div>
              )}
            />
            {data && (
              <Pagination
                page={data.page}
                pages={data.pages}
                total={data.total}
                onChange={setPage}
                label="invoices"
              />
            )}
          </>
        )}
      </Card>
      <NewInvoiceModal
        open={open}
        onClose={close}
        presetRequest={preset}
        onCreated={(inv) => {
          toast.success(`Invoice ${inv.invoiceNo} created`);
          reload();
          window.open(inv.pdfUrl, '_blank', 'noopener');
        }}
      />
    </>
  );
}
