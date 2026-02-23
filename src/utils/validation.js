const { body, validationResult } = require('express-validator');

const signupValidation = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('usernameOrEmail').trim().notEmpty().withMessage('Username or email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const addEmployeeValidation = [
  body('first_name').trim().notEmpty().withMessage('First name is required'),
  body('last_name').trim().notEmpty().withMessage('Last name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('gender').optional().isIn(['Male', 'Female', 'Other']).withMessage('Gender must be Male, Female, or Other'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('salary').isFloat({ min: 1000 }).withMessage('Salary must be at least 1000'),
  body('date_of_joining').notEmpty().withMessage('Date of joining is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
];

const updateEmployeeValidation = [
  body('first_name').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('last_name').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().trim().isEmail().withMessage('Valid email is required'),
  body('gender').optional().isIn(['Male', 'Female', 'Other']).withMessage('Gender must be Male, Female, or Other'),
  body('designation').optional().trim().notEmpty().withMessage('Designation cannot be empty'),
  body('salary').optional().isFloat({ min: 1000 }).withMessage('Salary must be at least 1000'),
  body('date_of_joining').optional().notEmpty().withMessage('Date of joining is required'),
  body('department').optional().trim().notEmpty().withMessage('Department cannot be empty'),
];

const getValidationErrors = (req) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errors.array().map((e) => ({ field: e.path, message: e.msg }));
  }
  return null;
};

module.exports = {
  signupValidation,
  loginValidation,
  addEmployeeValidation,
  updateEmployeeValidation,
  getValidationErrors,
};
