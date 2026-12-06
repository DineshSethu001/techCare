// Single source of truth for enums shared by models, validators and controllers.

export const ADMIN_ROLES = ['superadmin', 'admin', 'technician'];

export const SERVICE_CATEGORIES = [
  'Computer & Hardware',
  'Networking',
  'CCTV & Security',
  'IT Support & Maintenance',
];

// The 8 lifecycle steps, in timeline order. "Cancelled" sits outside the timeline.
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
export const REQUEST_STATUSES = [...REQUEST_STEPS, CANCELLED];

export const STATUS_GROUPS = {
  new: ['Submitted', 'Received'],
  pending: ['Technician assigned', 'Waiting for customer approval'],
  inProgress: ['Inspection', 'Service in progress'],
  completed: ['Service completed', 'Request closed'],
  cancelled: [CANCELLED],
};

export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const LOCATION_TYPES = ['home_office', 'shop_visit', 'remote'];
export const CONTACT_METHODS = ['Phone', 'WhatsApp', 'SMS', 'Email'];

export const NOTIFICATION_CHANNELS = ['email', 'whatsapp', 'sms'];
export const NOTIFICATION_STATUSES = ['queued', 'sent', 'delivered', 'failed'];

export const ENQUIRY_STATUSES = ['new', 'replied', 'closed'];

export const MOBILE_REGEX = /^\d{10}$/;
export const REQUEST_ID_REGEX = /^TC-\d{6}-[A-Z0-9]{4}$/;
