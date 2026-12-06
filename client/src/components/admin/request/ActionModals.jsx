import { useEffect, useState } from 'react';
import { Alert, Button, Input, Modal, Textarea } from '@/components/ui';
import { getErrorMessage } from '@/utils/errors';

export function CompleteModal({ open, onClose, request, onConfirm }) {
  const [finalCharge, setFinalCharge] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setFinalCharge(request?.charges?.final ?? request?.charges?.quoted ?? '');
      setWarrantyMonths(request?.warranty?.months ?? '');
      setNote('');
      setError('');
    }
  }, [open, request]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = {};
      if (finalCharge !== '') body.finalCharge = Number(finalCharge);
      if (warrantyMonths !== '') body.warrantyMonths = Number(warrantyMonths);
      if (note.trim()) body.note = note.trim();
      await onConfirm(body);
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
      title="Mark as completed"
      description={request?.requestId}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="complete-form" loading={busy}>
            Mark completed
          </Button>
        </>
      }
    >
      <form id="complete-form" onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Final charge"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={finalCharge}
            onChange={(e) => setFinalCharge(e.target.value)}
            data-autofocus
          />
          <Input
            label="Warranty (months)"
            type="number"
            min="0"
            max="60"
            step="1"
            inputMode="numeric"
            value={warrantyMonths}
            onChange={(e) => setWarrantyMonths(e.target.value)}
          />
        </div>
        <Input
          label="Note (staff only)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
        />
        <Alert tone="blue">
          The customer will be sent the completion message by email
          {request?.snapshot?.email ? '' : ' (no email on file)'} and WhatsApp if enabled. Delivery
          status appears in this panel.
        </Alert>
        {error && <Alert>{error}</Alert>}
      </form>
    </Modal>
  );
}

export function CancelModal({ open, onClose, request, onConfirm }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setError('');
    }
  }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    if (reason.trim().length < 3) {
      setError('Give a short reason');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onConfirm(reason.trim());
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
      title="Cancel this request?"
      description={request?.requestId}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Keep request
          </Button>
          <Button variant="danger" type="submit" form="cancel-form" loading={busy}>
            Cancel request
          </Button>
        </>
      }
    >
      <form id="cancel-form" onSubmit={submit} className="space-y-4">
        <Textarea
          label="Reason (staff only)"
          required
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          error={error}
          data-autofocus
          hint="Saved in the history. The customer only sees that the request was cancelled."
        />
      </form>
    </Modal>
  );
}
