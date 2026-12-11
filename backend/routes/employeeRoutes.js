
import express from "express";

import {
  getEmployees,
  getEmployeeById,
  addEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require login
router.use(protect);

// Get all employees
router.get("/", getEmployees);

// Get single employee
router.get("/:id", getEmployeeById);

// Admin only - Add employee
router.post("/", adminOnly, addEmployee);

// Admin only - Update employee
router.put("/:id", adminOnly, updateEmployee);

// Admin only - Delete employee
router.delete("/:id", adminOnly, deleteEmployee);

export default router;
