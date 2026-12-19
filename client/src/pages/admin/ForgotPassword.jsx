import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail } from 'lucide-react';
import { authApi } from '@/api/admin';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Alert, Button, Input } from '@/components/ui';
import AuthCard from '@/components/admin/AuthCard';
import { getErrorMessage } from '@/utils/errors';

const schema = z.object({ email: z.string().trim().email('Enter a valid email') });

export default function ForgotPassword() {
  useDocumentTitle('Forgot password');
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    setError('');
    try {
      const res = await authApi.forgotPassword(email);
      setSent(res.message);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send the reset email. Please try again.'));
    }
  };

  return (
    <AuthCard
      title="Forgot password"
      description="Enter your admin email and we’ll send you a link to choose a new password."
    >
      {sent ? (
        <Alert tone="green">{sent}</Alert>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Input
            label="Email"
            type="email"
            icon={Mail}
            autoComplete="username"
            error={errors.email?.message}
            {...register('email')}
          />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
