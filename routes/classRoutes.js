import express from "express";
import {
  getAllClasses,
  getStudentClasses,
  createClass,
  updateClass,
  deleteClass,
} from "../controllers/classController.js";
import auth from "../middleware/authMiddleware.js";
import role from "../middleware/roleMiddleware.js";

const router = express.Router();

// @route   GET /api/classes
// @desc    Get all classes (admin)
// @access  Private/Admin
router.get("/", auth, role("admin"), getAllClasses);

// @route   GET /api/classes/student
// @desc    Get classes for logged in student
// @access  Private/Student
router.get("/student", auth, role("student"), getStudentClasses);

// @route   POST /api/classes
// @desc    Create a class (admin)
// @access  Private/Admin
router.post("/", auth, role("admin"), createClass);

// @route   PUT /api/classes/:id
// @desc    Update a class (admin)
// @access  Private/Admin
router.put("/:id", auth, role("admin"), updateClass);

// @route   DELETE /api/classes/:id
// @desc    Delete a class (admin)
// @access  Private/Admin
router.delete("/:id", auth, role("admin"), deleteClass);

export default router;
