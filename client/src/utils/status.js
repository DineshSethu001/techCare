export const REQUEST_STEPS = [
  'Submitted',
  'Received',
  'Technician assigned',
  'Inspection',
  'Waiting for customer approval',
  'Service in progress',
  'Service completed',
  'Request closed',
];
export const CANCELLED = 'Cancelled';

export const STATUS_GROUPS = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New', statuses: ['Submitted', 'Received'] },
  {
    key: 'pending',
    label: 'Pending',
    statuses: ['Technician assigned', 'Waiting for customer approval'],
  },
  { key: 'inProgress', label: 'In progress', statuses: ['Inspection', 'Service in progress'] },
  { key: 'completed', label: 'Completed', statuses: ['Service completed', 'Request closed'] },
  { key: 'cancelled', label: 'Cancelled', statuses: [CANCELLED] },
];

const TONE_BY_GROUP = {
  new: 'blue',
  pending: 'amber',
  inProgress: 'indigo',
  completed: 'green',
  cancelled: 'red',
};

export function groupOf(status) {
  return STATUS_GROUPS.find((g) => g.statuses?.includes(status))?.key;
}
export const statusTone = (status) => TONE_BY_GROUP[groupOf(status)] ?? 'grey';

export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const priorityTone = { Low: 'grey', Medium: 'blue', High: 'amber', Urgent: 'red' };

export const LOCATION_LABELS = {
  home_office: 'Home / office visit',
  shop_visit: 'Shop visit',
  remote: 'Remote support',
};

// Notification status wording must never overstate what the provider confirmed.
export const NOTIFICATION_LABELS = {
  queued: { label: 'Queued', tone: 'grey', hint: 'Waiting to be handed to the provider' },
  sent: {
    label: 'Sent',
    tone: 'blue',
    hint: 'Accepted by the provider. Delivery not confirmed yet.',
  },
  delivered: { label: 'Delivered', tone: 'green', hint: 'Provider confirmed delivery' },
  failed: { label: 'Failed', tone: 'red', hint: 'Not delivered' },
};
