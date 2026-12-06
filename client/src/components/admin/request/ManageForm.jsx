import { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import { Alert, Button, Input, Select } from '@/components/ui';
import { PRIORITIES, REQUEST_STEPS, CANCELLED } from '@/utils/status';
import { toDateInput } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

const fromRequest = (r) => ({
  technician: r.technician?._id ?? '',
  status: r.status,
  priority: r.priority,
  quotedCharge: r.charges?.quoted ?? '',
  finalCharge: r.charges?.final ?? '',
  expectedDate: r.expectedDate ? toDateInput(r.expectedDate) : '',
  statusNote: '',
});

const num = (v) => (v === '' || v === null ? null : Number(v));

export default function ManageForm({ request, technicians, isManager, onSave }) {
  const initial = useMemo(() => fromRequest(request), [request]);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setForm(initial), [initial]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const diff = {};
  if (form.technician !== initial.technician) diff.technician = form.technician || null;
  if (form.status !== initial.status) diff.status = form.status;
  if (form.priority !== initial.priority) diff.priority = form.priority;
  if (String(form.quotedCharge) !== String(initial.quotedCharge))
    diff.quotedCharge = num(form.quotedCharge);
  if (String(form.finalCharge) !== String(initial.finalCharge))
    diff.finalCharge = num(form.finalCharge);
  if (form.expectedDate !== initial.expectedDate) diff.expectedDate = form.expectedDate || null;
  const dirty = Object.keys(diff).length > 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!dirty) return;
    setBusy(true);
    setError('');
    try {
      await onSave({
        ...diff,
        ...(diff.status && form.statusNote.trim() ? { statusNote: form.statusNote.trim() } : {}),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const techOptions = [
    { value: '', label: 'Unassigned' },
    ...technicians
      .filter((t) => t.isActive || t._id === initial.technician)
      .map((t) => ({ value: t._id, label: `${t.name}${t.isActive ? '' : ' (inactive)'}` })),
  ];
  const statusOptions = [
    ...REQUEST_STEPS.map((s) => ({ value: s, label: s })),
    ...(request.status === CANCELLED
      ? [{ value: CANCELLED, label: 'Cancelled', disabled: true }]
      : []),
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Technician"
          options={techOptions}
          value={form.technician}
          onChange={set('technician')}
          disabled={!isManager}
        />
        <Select
          label="Status"
          options={statusOptions}
          value={form.status}
          onChange={set('status')}
        />
        <Select
          label="Priority"
          options={PRIORITIES}
          value={form.priority}
          onChange={set('priority')}
          disabled={!isManager}
        />
        <Input
          label="Expected date"
          type="date"
          value={form.expectedDate}
          onChange={set('expectedDate')}
        />
        <Input
          label="Quoted charge"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={form.quotedCharge}
          onChange={set('quotedCharge')}
          disabled={!isManager}
          hint="Shown to the customer as the quote"
        />
        <Input
          label="Final charge"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={form.finalCharge}
          onChange={set('finalCharge')}
          disabled={!isManager}
          hint="Shown after completion"
        />
      </div>
      {diff.status && (
        <Input
          label="Status note (staff only)"
          value={form.statusNote}
          onChange={set('statusNote')}
          maxLength={500}
          hint="Saved in the history; not shown to the customer"
        />
      )}
      {diff.status === 'Service completed' && (
        <Alert tone="blue">
          Saving with “Service completed” also sends the completion message to the customer.
        </Alert>
      )}
      {!isManager && (
        <p className="text-xs text-muted-soft">
          Technicians can change status and expected date. Ask an admin for other changes.
        </p>
      )}
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy} disabled={!dirty}>
          <Save size={16} aria-hidden="true" /> Save update
        </Button>
        {dirty && (
          <Button variant="ghost" onClick={() => setForm(initial)} disabled={busy}>
            Discard changes
          </Button>
        )}
      </div>
    </form>
  );
}
