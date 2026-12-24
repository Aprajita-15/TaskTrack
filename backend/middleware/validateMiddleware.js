const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

const validateRequest = (validatorFn) => (req, res, next) => {
  const errors = validatorFn(req);
  if (errors.length > 0) {
    return next(new ApiError(400, errors[0].message, errors));
  }
  return next();
};

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.isValidObjectId(value)) {
    return next(
      new ApiError(400, `Invalid ${paramName} format`, [
        { field: paramName, message: `Invalid ${paramName} format` },
      ])
    );
  }
  return next();
};

module.exports = { validateRequest, validateObjectId };
