const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

const validateRegister = (req) => {
  const errors = [];
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({
      field: 'name',
      message: 'Name is required and must be at least 2 characters long',
    });
  } else if (name.trim().length > 60) {
    errors.push({
      field: 'name',
      message: 'Name cannot exceed 60 characters',
    });
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address',
    });
  }

  if (!password || typeof password !== 'string') {
    errors.push({
      field: 'password',
      message: 'Password is required',
    });
  } else if (!PASSWORD_STRENGTH_REGEX.test(password)) {
    errors.push({
      field: 'password',
      message:
        'Password must be at least 6 characters long and contain at least one letter and one number',
    });
  }

  return errors;
};

const validateLogin = (req) => {
  const errors = [];
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address',
    });
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.push({
      field: 'password',
      message: 'Password is required',
    });
  }

  return errors;
};

const validateUpdateProfile = (req) => {
  const errors = [];
  const { name, currentPassword, newPassword } = req.body || {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push({
        field: 'name',
        message: 'Name must be at least 2 characters long',
      });
    } else if (name.trim().length > 60) {
      errors.push({
        field: 'name',
        message: 'Name cannot exceed 60 characters',
      });
    }
  }

  if (newPassword !== undefined && newPassword !== '') {
    if (!currentPassword) {
      errors.push({
        field: 'currentPassword',
        message: 'Current password is required to set a new password',
      });
    }
    if (typeof newPassword !== 'string' || !PASSWORD_STRENGTH_REGEX.test(newPassword)) {
      errors.push({
        field: 'newPassword',
        message:
          'New password must be at least 6 characters long and contain at least one letter and one number',
      });
    }
  }

  return errors;
};

module.exports = {
  validateRegister,
  validateLogin,
  validateUpdateProfile,
};
