import { business } from '../../config/business.js';

export function requestCompletedMessage({ name, requestId }) {
  return `Hello ${name},

Your service request #${requestId} has been successfully resolved.

Our technical team has completed the requested service.

If you need any further assistance, please feel free to contact us. We're always happy to help!

Thank you for choosing ${business.name}.`;
}

export const requestCompletedSubject = (requestId) =>
  `Your ${business.name} request #${requestId} is complete`;
