import { useEffect, useState } from 'react';
import { Pencil, Phone, Plus, Trash2, Users } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageSpinner,
} from '@/components/ui';
import { getErrorMessage } from '@/utils/errors';

const blank = { name: '', phone: '', skills: '', isActive: true };

function TechnicianModal({ open, onClose, technician, onSaved }) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(technician ? { ...technician, skills: technician.skills.join(', ') } : blank);
      setErrors({});
      setError('');
    }
  }, [open, technician]);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter a name';
    if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = 'Enter a 10-digit phone number';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      skills: form.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isActive: form.isActive,
    };
    setBusy(true);
    setError('');
    try {
      const saved = technician
        ? await adminApi.updateTechnician(technician._id, body)
        : await adminApi.createTechnician(body);
      onSaved(saved);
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
      title={technician ? 'Edit technician' : 'Add technician'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="tech-form" loading={busy}>
            Save
          </Button>
        </>
      }
    >
      <form id="tech-form" onSubmit={submit} className="space-y-4" noValidate>
        <Input
          label="Name"
          required
          value={form.name}
          error={errors.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          data-autofocus
        />
        <Input
          label="Phone"
          required
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={form.phone}
          error={errors.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
        />
        <Input
          label="Skills"
          hint="Comma separated, e.g. CCTV, Networking, Laptops"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
        />
        <label className="flex min-h-touch cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="h-5 w-5 accent-primary"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Active (can be assigned to requests)
        </label>
        {error && <Alert>{error}</Alert>}
      </form>
    </Modal>
  );
}

export default function Technicians() {
  useDocumentTitle('Technicians');
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(() => adminApi.technicians(), []);
  const [editing, setEditing] = useState(null); // null | 'new' | technician
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await adminApi.deleteTechnician(deleting._id);
      toast.success('Technician removed');
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error('Could not remove', getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Technicians"
        description="People who can be assigned to requests."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus size={18} aria-hidden="true" /> Add technician
          </Button>
        }
      />
      {loading && !data && <PageSpinner />}
      {error && (
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      )}
      {data && !data.length && (
        <Card>
          <EmptyState
            icon={Users}
            title="No technicians yet"
            description="Add your team so you can assign requests."
            action={<Button onClick={() => setEditing('new')}>Add technician</Button>}
          />
        </Card>
      )}
      {data?.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((t) => (
            <li key={t._id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">{t.name}</h2>
                  <a
                    href={`tel:${t.phone}`}
                    className="mt-0.5 inline-flex min-h-touch items-center gap-1.5 text-sm text-primary-text hover:underline"
                  >
                    <Phone size={14} aria-hidden="true" /> {t.phone}
                  </a>
                </div>
                <Badge tone={t.isActive ? 'green' : 'grey'} dot>
                  {t.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="mt-3 flex min-h-[28px] flex-wrap gap-1.5">
                {t.skills.length ? (
                  t.skills.map((s) => (
                    <Badge key={s} tone="blue">
                      {s}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-soft">No skills listed</span>
                )}
              </div>
              <p className="mt-4 text-sm text-muted">
                <span className="font-semibold text-ink">{t.openJobs}</span> open request
                {t.openJobs === 1 ? '' : 's'}
              </p>
              <div className="mt-4 flex gap-2 border-t border-line pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(t)}
                  aria-label={`Edit ${t.name}`}
                >
                  <Pencil size={14} aria-hidden="true" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger-outline"
                  onClick={() => setDeleting(t)}
                  aria-label={`Remove ${t.name}`}
                >
                  <Trash2 size={14} aria-hidden="true" /> Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <TechnicianModal
        open={Boolean(editing)}
        technician={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          toast.success('Technician saved');
          reload();
        }}
      />
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove technician?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)} disabled={busy}>
              Keep
            </Button>
            <Button variant="danger" onClick={remove} loading={busy}>
              Remove
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          {deleting?.name} will be removed. Technicians with open requests can’t be removed; mark
          them inactive instead.
        </p>
      </Modal>
    </>
  );
}
