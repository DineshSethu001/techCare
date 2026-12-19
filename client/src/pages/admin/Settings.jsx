import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, Plus, UserCog } from 'lucide-react';
import { adminApi, authApi } from '@/api/admin';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Select,
  Table,
} from '@/components/ui';
import { applyServerErrors, getErrorMessage } from '@/utils/errors';
import { formatDateTime } from '@/utils/format';

const password = z
  .string()
  .min(12, 'Use at least 12 characters')
  .regex(/[A-Za-z]/, 'Include a letter')
  .regex(/\d/, 'Include a number');

const pwSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: password,
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  });

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'technician', label: 'Technician' },
  { value: 'superadmin', label: 'Super admin' },
];

function ChangePassword() {
  const toast = useToast();
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(pwSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirm: '' },
  });

  const onSubmit = async ({ currentPassword, newPassword }) => {
    setError('');
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      toast.success('Password changed', res.message);
      reset();
    } catch (err) {
      if (!applyServerErrors(err, setFieldError)) setError(getErrorMessage(err));
    }
  };

  return (
    <Card>
      <CardHeader
        title="Change password"
        description="Changing it signs out your other sessions."
      />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-4">
        <Input
          label="Current password"
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 12 characters with a letter and a number"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={isSubmitting}>
          Update password
        </Button>
      </form>
    </Card>
  );
}

const userSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name'),
  email: z.string().trim().email('Enter a valid email'),
  role: z.enum(['superadmin', 'admin', 'technician']),
  password,
});

function AddUserModal({ open, onClose, onCreated }) {
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: { name: '', email: '', role: 'admin', password: '' },
  });

  const close = () => {
    reset();
    setError('');
    onClose();
  };
  const onSubmit = async (values) => {
    setError('');
    try {
      await adminApi.createUser(values);
      onCreated();
      close();
    } catch (err) {
      if (!applyServerErrors(err, setFieldError)) setError(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add staff account"
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" loading={isSubmitting}>
            Create account
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Name"
          required
          error={errors.name?.message}
          {...register('name')}
          data-autofocus
        />
        <Input
          label="Email"
          type="email"
          required
          autoComplete="off"
          error={errors.email?.message}
          {...register('email')}
        />
        <Select label="Role" options={ROLES} error={errors.role?.message} {...register('role')} />
        <Input
          label="Temporary password"
          type="text"
          required
          autoComplete="new-password"
          hint="Share it securely; they should change it after signing in."
          error={errors.password?.message}
          {...register('password')}
        />
        {error && <Alert>{error}</Alert>}
      </form>
    </Modal>
  );
}

const setPwSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  });

/** Superadmin sets a new password for a staff member who forgot theirs. */
function SetPasswordModal({ user, onClose }) {
  const toast = useToast();
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(setPwSchema), defaultValues: { password: '', confirm: '' } });

  const close = () => {
    reset();
    setError('');
    onClose();
  };
  const onSubmit = async ({ password: pw }) => {
    setError('');
    try {
      const res = await adminApi.setUserPassword(user._id, pw);
      toast.success('Password set', res.message);
      close();
    } catch (err) {
      if (!applyServerErrors(err, setFieldError)) setError(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={Boolean(user)}
      onClose={close}
      title={user ? `Set a new password for ${user.name}` : 'Set password'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="set-pw-form" loading={isSubmitting}>
            Set password
          </Button>
        </>
      }
    >
      <form id="set-pw-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <p className="text-sm text-muted">
          They will be signed out everywhere and must sign in with the new password. Share it with
          them securely.
        </p>
        <Input
          label="New password"
          type="text"
          required
          autoComplete="new-password"
          hint="At least 12 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
          data-autofocus
        />
        <Input
          label="Confirm new password"
          type="text"
          required
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        {error && <Alert>{error}</Alert>}
      </form>
    </Modal>
  );
}

function StaffAccounts() {
  const { admin } = useAuth();
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(() => adminApi.users(), []);
  const [adding, setAdding] = useState(false);
  const [settingPw, setSettingPw] = useState(null);

  const update = async (u, body, msg) => {
    try {
      await adminApi.updateUser(u._id, body);
      toast.success(msg);
      reload();
    } catch (err) {
      toast.error('Could not update account', getErrorMessage(err));
    }
  };

  return (
    <Card padded={false}>
      <div className="p-5 sm:p-6">
        <CardHeader
          title="Staff accounts"
          description="Superadmins manage who can sign in. Changing a role or deactivating signs that person out."
          action={
            <Button size="sm" onClick={() => setAdding(true)}>
              <Plus size={16} aria-hidden="true" /> Add account
            </Button>
          }
          className="mb-0"
        />
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} compact />
      ) : (
        <Table
          caption="Staff accounts"
          loading={loading}
          rows={data ?? []}
          empty={<EmptyState icon={UserCog} title="No accounts" compact />}
          renderMobile={(u) => (
            <div className="space-y-3 px-4 py-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium">
                    {u.name}
                    {u._id === admin._id && <span className="ml-1 text-xs text-muted">(you)</span>}
                  </p>
                  <p className="truncate text-xs text-muted">{u.email}</p>
                </div>
                <Badge tone={u.isActive ? 'green' : 'grey'} dot>
                  {u.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <Select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  options={ROLES}
                  disabled={u._id === admin._id}
                  onChange={(e) => update(u, { role: e.target.value }, 'Role updated')}
                  className="min-w-0 flex-1"
                />
                {u._id !== admin._id && (
                  <Button size="sm" variant="outline" onClick={() => setSettingPw(u)}>
                    <KeyRound size={14} aria-hidden="true" /> Set password
                  </Button>
                )}
                {u._id !== admin._id && (
                  <Button
                    size="sm"
                    variant={u.isActive ? 'danger-outline' : 'outline'}
                    onClick={() =>
                      update(
                        u,
                        { isActive: !u.isActive },
                        u.isActive ? 'Account deactivated' : 'Account reactivated',
                      )
                    }
                  >
                    {u.isActive ? 'Deactivate' : 'Reactivate'}
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted">Last sign-in: {formatDateTime(u.lastLoginAt)}</p>
            </div>
          )}
          columns={[
            {
              key: 'name',
              header: 'Name',
              render: (u) => (
                <span>
                  <span className="font-medium">{u.name}</span>
                  {u._id === admin._id && <span className="ml-1 text-xs text-muted">(you)</span>}
                  <span className="block text-xs text-muted">{u.email}</span>
                </span>
              ),
            },
            {
              key: 'role',
              header: 'Role',
              render: (u) => (
                <Select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  options={ROLES}
                  disabled={u._id === admin._id}
                  onChange={(e) => update(u, { role: e.target.value }, 'Role updated')}
                  className="w-40"
                />
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (u) => (
                <Badge tone={u.isActive ? 'green' : 'grey'} dot>
                  {u.isActive ? 'Active' : 'Inactive'}
                </Badge>
              ),
            },
            {
              key: 'last',
              header: 'Last sign-in',
              className: 'whitespace-nowrap text-muted',
              render: (u) => formatDateTime(u.lastLoginAt),
            },
            {
              key: 'actions',
              header: <span className="sr-only">Actions</span>,
              render: (u) =>
                u._id !== admin._id && (
                  <span className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSettingPw(u)}>
                      <KeyRound size={14} aria-hidden="true" /> Set password
                    </Button>
                    <Button
                      size="sm"
                      variant={u.isActive ? 'danger-outline' : 'outline'}
                      onClick={() =>
                        update(
                          u,
                          { isActive: !u.isActive },
                          u.isActive ? 'Account deactivated' : 'Account reactivated',
                        )
                      }
                    >
                      {u.isActive ? 'Deactivate' : 'Reactivate'}
                    </Button>
                  </span>
                ),
            },
          ]}
        />
      )}
      <SetPasswordModal user={settingPw} onClose={() => setSettingPw(null)} />
      <AddUserModal
        open={adding}
        onClose={() => setAdding(false)}
        onCreated={() => {
          toast.success('Account created');
          reload();
        }}
      />
    </Card>
  );
}

export default function Settings() {
  useDocumentTitle('Settings');
  const { admin, isSuperadmin } = useAuth();
  return (
    <>
      <AdminPageHeader title="Settings" description={`Signed in as ${admin.email}`} />
      <div className="space-y-6">
        <ChangePassword />
        {isSuperadmin && <StaffAccounts />}
        <Card>
          <CardHeader title="Business details" />
          <p className="text-sm text-muted">
            Phone, email, address, hours and prices shown on the website live in{' '}
            <code className="rounded bg-page px-1.5 py-0.5">client/src/data/site.js</code> and{' '}
            <code className="rounded bg-page px-1.5 py-0.5">client/src/data/services.js</code>.
            Invoice details live in{' '}
            <code className="rounded bg-page px-1.5 py-0.5">server/src/config/business.js</code>.
          </p>
        </Card>
      </div>
    </>
  );
}
