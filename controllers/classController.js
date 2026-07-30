import LiveClass from "../models/LiveClass.js";
import User from "../models/User.js";
import Subject from "../models/Subject.js";
import moment from "moment-timezone";

/**
 * @description Get all classes (for admins)
 * @route GET /api/classes
 * @access Private/Admin
 */
export const getAllClasses = async (req, res) => {
  try {
    const classes = await LiveClass.find()
      .populate("tutor", "name")
      .populate("subject", "name")
      .populate("students", "name email");
    res.json(classes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

/**
 * @description Get classes for the logged-in student
 * @route GET /api/classes/student
 * @access Private/Student
 */
export const getStudentClasses = async (req, res) => {
  try {
    const classes = await LiveClass.find({ students: req.user.userId })
      .populate("tutor", "name")
      .populate("subject", "name")
      .sort({ date: 1 });
    res.json(classes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

/**
 * @description Create a new class
 * @route POST /api/classes
 * @access Private/Admin
 */
export const createClass = async (req, res) => {
  const { subject, tutor, students, date, startTime, endTime, meetLink } = req.body;

  // Basic validation
  if (!subject || !tutor || !date || !startTime || !endTime || !meetLink) {
    return res.status(400).json({ msg: "Please provide all required fields" });
  }

  try {
    // Check if tutor and subject exist
    const tutorExists = await User.findById(tutor);
    if (!tutorExists || tutorExists.role !== 'tutor') {
        return res.status(404).json({ msg: "Tutor not found" });
    }
    const subjectExists = await Subject.findById(subject);
    if (!subjectExists) {
        return res.status(404).json({ msg: "Subject not found" });
    }

    // Check for tutor availability
    const isAvailable = await LiveClass.isTutorAvailable(tutor, date, startTime, endTime);
    if (!isAvailable) {
        return res.status(400).json({ msg: "Tutor has a scheduling conflict at this time." });
    }

    const newClass = new LiveClass({
      subject,
      tutor,
      students,
      date,
      startTime,
      endTime,
      meetLink,
      createdBy: req.user.userId
    });

    const liveClass = await newClass.save();
    
    // Populate fields for the response
    await liveClass.populate("tutor", "name");
    await liveClass.populate("subject", "name");

    res.status(201).json(liveClass);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

/**
 * @description Update a class
 * @route PUT /api/classes/:id
 * @access Private/Admin
 */
export const updateClass = async (req, res) => {
    const { subject, tutor, students, date, startTime, endTime, meetLink } = req.body;
    const { id } = req.params;

    try {
        let liveClass = await LiveClass.findById(id);
        if (!liveClass) {
            return res.status(404).json({ msg: "Class not found" });
        }

        // Check for tutor availability if date/time/tutor is changing
        const isTutorChanging = tutor && tutor.toString() !== liveClass.tutor.toString();
        const isTimeChanging = date || startTime || endTime;

        if (isTutorChanging || isTimeChanging) {
            const newTutor = tutor || liveClass.tutor;
            const newDate = date || liveClass.date;
            const newStartTime = startTime || liveClass.startTime;
            const newEndTime = endTime || liveClass.endTime;
            
            const isAvailable = await LiveClass.isTutorAvailable(newTutor, newDate, newStartTime, newEndTime, id);
            if (!isAvailable) {
                return res.status(400).json({ msg: "Tutor has a scheduling conflict at this time." });
            }
        }
        
        // Update fields
        liveClass.subject = subject || liveClass.subject;
        liveClass.tutor = tutor || liveClass.tutor;
        liveClass.students = students || liveClass.students;
        liveClass.date = date || liveClass.date;
        liveClass.startTime = startTime || liveClass.startTime;
        liveClass.endTime = endTime || liveClass.endTime;
        liveClass.meetLink = meetLink || liveClass.meetLink;

        await liveClass.save();
        
        // Populate for response
        await liveClass.populate("tutor", "name");
        await liveClass.populate("subject", "name");

        res.json(liveClass);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
};


/**
 * @description Delete a class
 * @route DELETE /api/classes/:id
 * @access Private/Admin
 */
export const deleteClass = async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);

    if (!liveClass) {
      return res.status(404).json({ msg: "Class not found" });
    }

    await liveClass.deleteOne(); // use deleteOne instead of remove

    res.json({ msg: "Class removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};
