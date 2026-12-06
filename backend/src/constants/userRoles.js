export const USER_ROLES = Object.freeze({
  CUSTOMER: 'customer',
  WORKER: 'worker',
  ADMIN: 'admin',
});

export const PUBLIC_REGISTER_ROLES = Object.freeze([
  USER_ROLES.CUSTOMER,
  USER_ROLES.WORKER,
]);

export const ACCOUNT_STATUSES = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
});

export const VERIFICATION_STATUSES = Object.freeze({
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  DOCUMENTS_REQUESTED: 'documents_requested',
});
