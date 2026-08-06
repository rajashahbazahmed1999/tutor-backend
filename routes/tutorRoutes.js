import express from "express";

import auth from "../middleware/authMiddleware.js";
import role from "../middleware/roleMiddleware.js";

import {
  createTutor,
  getTutors,
  deleteTutor,
} from "../controllers/tutorController.js";

const router = express.Router();

router.get("/", getTutors);

// Only admins should be able to create and delete tutors
router.post("/", auth, role("admin"), createTutor);

router.delete("/:id", auth, role("admin"), deleteTutor);

export default router;