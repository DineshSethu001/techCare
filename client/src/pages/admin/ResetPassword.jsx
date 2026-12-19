import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock } from 'lucide-react';
import { authApi } from '@/api/admin';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Alert, Button, Input } from '@/components/ui';
import AuthCard from '@/components/admin/AuthCard';
import { getErrorMessage } from '@/utils/errors';

const schema = z
  .object({
    password: z
      .string()
      .min(12, 'Use at least 12 characters')
      .regex(/[A-Za-z]/, 'Include a letter')
      .regex(/\d/, 'Include a number'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  });

export default function ResetPassword() {
  useDocumentTitle('Reset password');
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '', confirm: '' } });

  const onSubmit = async ({ password }) => {
    setError('');
    try {
      const res = await authApi.resetPassword({ token, password });
      setDone(res.message);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset your password. Please try again.'));
    }
  };

  if (!/^[a-f0-9]{64}$/.test(token)) {
    return (
      <AuthCard title="Reset password">
        <Alert>
          This reset link is incomplete or invalid. Open the link from your email again, or{' '}
          <Link to="/admin/forgot-password" className="font-medium underline">
            ask for a new one
          </Link>
          .
        </Alert>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Use at least 12 characters, with a letter and a number."
    >
      {done ? (
        <div className="space-y-5">
          <Alert tone="green">{done}</Alert>
          <Button to="/admin/login" size="lg" fullWidth>
            Go to admin login
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Input
            label="New password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm new password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            error={errors.confirm?.message}
            {...register('confirm')}
          />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
            Reset password
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
