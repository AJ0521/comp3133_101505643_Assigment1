const User = require('../models/User');
const Employee = require('../models/Employee');
const jwt = require('jsonwebtoken');
const {
  signupValidation,
  loginValidation,
  addEmployeeValidation,
  updateEmployeeValidation,
  getValidationErrors,
} = require('../utils/validation');
const { uploadToCloudinary } = require('../utils/cloudinary');

const createToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });

const runValidation = async (validations, input) => {
  const req = { body: input };
  await Promise.all(validations.map((v) => v.run(req)));
  return getValidationErrors(req);
};

const resolvers = {
  Query: {
    async login(_, { input }) {
      const errors = await runValidation(loginValidation, input);
      if (errors) {
        return {
          success: false,
          message: 'Validation failed',
          user: null,
          token: null,
          errors,
        };
      }
      const { usernameOrEmail, password } = input;
      const isEmail = usernameOrEmail.includes('@');
      const user = await User.findOne(
        isEmail ? { email: usernameOrEmail } : { username: usernameOrEmail }
      );
      if (!user) {
        return {
          success: false,
          message: 'Invalid username/email or password',
          user: null,
          token: null,
        };
      }
      const match = await user.comparePassword(password);
      if (!match) {
        return {
          success: false,
          message: 'Invalid username/email or password',
          user: null,
          token: null,
        };
      }
      const token = createToken(user._id);
      return {
        success: true,
        message: 'Login successful',
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          created_at: user.createdAt,
          updated_at: user.updatedAt,
        },
        token,
      };
    },

    async getAllEmployees() {
      try {
        const employees = await Employee.find().sort({ createdAt: -1 });
        return {
          success: true,
          message: 'Employees retrieved successfully',
          employees: employees.map(formatEmployee),
          count: employees.length,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Failed to get employees',
          employees: [],
          count: 0,
        };
      }
    },

    async getEmployeeByEid(_, { eid }) {
      try {
        const employee = await Employee.findById(eid);
        if (!employee) {
          return {
            success: false,
            message: 'Employee not found',
            employee: null,
            errors: null,
          };
        }
        return {
          success: true,
          message: 'Employee retrieved successfully',
          employee: formatEmployee(employee),
          errors: null,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Failed to get employee',
          employee: null,
          errors: null,
        };
      }
    },

    async getEmployeesByDesignationOrDepartment(_, { designation, department }) {
      try {
        const filter = {};
        if (designation) filter.designation = new RegExp(designation, 'i');
        if (department) filter.department = new RegExp(department, 'i');
        const employees = await Employee.find(filter).sort({ createdAt: -1 });
        return {
          success: true,
          message: 'Employees retrieved successfully',
          employees: employees.map(formatEmployee),
          count: employees.length,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Failed to get employees',
          employees: [],
          count: 0,
        };
      }
    },
  },

  Mutation: {
    async signup(_, { input }) {
      const errors = await runValidation(signupValidation, input);
      if (errors) {
        return {
          success: false,
          message: 'Validation failed',
          user: null,
          errors,
        };
      }
      try {
        const existing = await User.findOne({
          $or: [{ username: input.username }, { email: input.email }],
        });
        if (existing) {
          return {
            success: false,
            message: existing.username === input.username ? 'Username already exists' : 'Email already exists',
            user: null,
            errors: null,
          };
        }
        const user = await User.create(input);
        return {
          success: true,
          message: 'Account created successfully',
          user: {
            _id: user._id,
            username: user.username,
            email: user.email,
            created_at: user.createdAt,
            updated_at: user.updatedAt,
          },
          errors: null,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Signup failed',
          user: null,
          errors: null,
        };
      }
    },

    async addEmployee(_, { input }) {
      const errors = await runValidation(addEmployeeValidation, input);
      if (errors) {
        return {
          success: false,
          message: 'Validation failed',
          employee: null,
          errors,
        };
      }
      try {
        const existing = await Employee.findOne({ email: input.email });
        if (existing) {
          return {
            success: false,
            message: 'Employee with this email already exists',
            employee: null,
            errors: null,
          };
        }
        let employee_photo = null;
        if (input.photo_base64) {
          try {
            const base64Data = input.photo_base64.replace(/^data:image\/\w+;base64,/, '');
            const buffer = Buffer.from(base64Data, 'base64');
            const result = await uploadToCloudinary(buffer);
            employee_photo = result.secure_url;
          } catch (uploadErr) {
            return {
              success: false,
              message: 'Photo upload failed: ' + uploadErr.message,
              employee: null,
              errors: null,
            };
          }
        }
        const payload = {
          first_name: input.first_name,
          last_name: input.last_name,
          email: input.email,
          gender: input.gender || undefined,
          designation: input.designation,
          salary: Number(input.salary),
          date_of_joining: new Date(input.date_of_joining),
          department: input.department,
          employee_photo,
        };
        const employee = await Employee.create(payload);
        return {
          success: true,
          message: 'Employee added successfully',
          employee: formatEmployee(employee),
          errors: null,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Failed to add employee',
          employee: null,
          errors: null,
        };
      }
    },

    async updateEmployeeByEid(_, { eid, input }) {
      const keys = Object.keys(input).filter((k) => input[k] !== undefined && k !== 'photo_base64');
      if (keys.length > 0) {
        const errors = await runValidation(updateEmployeeValidation, input);
        if (errors) {
          return {
            success: false,
            message: 'Validation failed',
            employee: null,
            errors,
          };
        }
      }
      try {
        const employee = await Employee.findById(eid);
        if (!employee) {
          return {
            success: false,
            message: 'Employee not found',
            employee: null,
            errors: null,
          };
        }
        let employee_photo = employee.employee_photo;
        if (input.photo_base64) {
          try {
            const base64Data = input.photo_base64.replace(/^data:image\/\w+;base64,/, '');
            const buffer = Buffer.from(base64Data, 'base64');
            const result = await uploadToCloudinary(buffer);
            employee_photo = result.secure_url;
          } catch (uploadErr) {
            return {
              success: false,
              message: 'Photo upload failed: ' + uploadErr.message,
              employee: null,
              errors: null,
            };
          }
        }
        const updateFields = {
          first_name: input.first_name ?? employee.first_name,
          last_name: input.last_name ?? employee.last_name,
          email: input.email ?? employee.email,
          gender: input.gender !== undefined ? input.gender : employee.gender,
          designation: input.designation ?? employee.designation,
          salary: input.salary !== undefined ? Number(input.salary) : employee.salary,
          date_of_joining: input.date_of_joining ? new Date(input.date_of_joining) : employee.date_of_joining,
          department: input.department ?? employee.department,
          employee_photo,
        };
        const updated = await Employee.findByIdAndUpdate(eid, updateFields, { new: true });
        return {
          success: true,
          message: 'Employee updated successfully',
          employee: formatEmployee(updated),
          errors: null,
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Failed to update employee',
          employee: null,
          errors: null,
        };
      }
    },

    async deleteEmployeeByEid(_, { eid }) {
      try {
        const employee = await Employee.findByIdAndDelete(eid);
        if (!employee) {
          return {
            success: false,
            message: 'Employee not found',
          };
        }
        return {
          success: true,
          message: 'Employee deleted successfully',
        };
      } catch (err) {
        return {
          success: false,
          message: err.message || 'Failed to delete employee',
        };
      }
    },
  },
};

function formatEmployee(doc) {
  return {
    _id: doc._id,
    first_name: doc.first_name,
    last_name: doc.last_name,
    email: doc.email,
    gender: doc.gender,
    designation: doc.designation,
    salary: doc.salary,
    date_of_joining: doc.date_of_joining,
    department: doc.department,
    employee_photo: doc.employee_photo,
    created_at: doc.createdAt,
    updated_at: doc.updatedAt,
  };
}

module.exports = resolvers;
