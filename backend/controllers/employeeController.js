
import Employee from "../models/Employee.js";
import Counter from "../models/Counter.js";

// @desc    Get all employees
// @route   GET /api/employees
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add new employee with auto-generated Employee ID
// @route   POST /api/employees
export const addEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      profilePhoto,
      gender,
      dateOfBirth,
      department,
      position,
      employmentType,
      joiningDate,
      salary,
      address,
      status,
    } = req.body;

    // Validate email
    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check whether email already exists
    const existingEmployee = await Employee.findOne({
      email: normalizedEmail,
    });

    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Find the highest existing Employee ID number
    const existingEmployees = await Employee.find({
      employeeId: /^EMP\d+$/,
    }).select("employeeId");

    const highestNumber = existingEmployees.reduce((max, employee) => {
      const number = Number(employee.employeeId.replace("EMP", ""));
      return Math.max(max, number);
    }, 0);

    // Initialize or update the counter
    await Counter.findOneAndUpdate(
      { _id: "employeeId" },
      { $max: { sequence: highestNumber } },
      { upsert: true, new: true }
    );

    // Generate the next Employee ID
    const counter = await Counter.findByIdAndUpdate(
      "employeeId",
      { $inc: { sequence: 1 } },
      { new: true }
    );

    const employeeId = `EMP${String(counter.sequence).padStart(3, "0")}`;

    // Create employee
    const employee = await Employee.create({
      employeeId,
      name,
      email: normalizedEmail,
      phone,
      profilePhoto,
      gender,
      dateOfBirth,
      department,
      position,
      employmentType,
      joiningDate,
      salary,
      address,
      status,
    });

    res.status(201).json({
      success: true,
      message: "Employee added successfully",
      employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
export const updateEmployee = async (req, res) => {
  try {
    // Prevent Employee ID from being changed
    const {
      employeeId,
      ...updateData
    } = req.body;

    // Normalize email if provided
    if (updateData.email) {
      if (typeof updateData.email !== "string") {
        return res.status(400).json({
          success: false,
          message: "Valid email is required",
        });
      }

      updateData.email = updateData.email.trim().toLowerCase();

      // Check duplicate email excluding current employee
      const existingEmployee = await Employee.findOne({
        email: updateData.email,
        _id: { $ne: req.params.id },
      });

      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
