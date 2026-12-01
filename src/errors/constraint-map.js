module.exports = {
  // school_id - pag nag-register ng taken na school_id
  users_school_id_key: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'That school ID is already registered.',
  },
  uq_users_school_id: {
    status: 409,
    code: 'SCHOOL_ID_TAKEN',
    message: 'That school ID is already registered.',
  },
  // email - pag nag-register ng taken na email
  users_email_key: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'That email is already registered.',
  },
  uq_users_email: {
    status: 409,
    code: 'EMAIL_TAKEN',
    message: 'That email is already registered.',
  },
};