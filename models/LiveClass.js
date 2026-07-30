import mongoose from "mongoose";
import moment from "moment-timezone";

const liveClassSchema = new mongoose.Schema({
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String, // HH:mm format
    required: true
  },
  endTime: {
    type: String, // HH:mm format
    required: true
  },
  meetLink: {
    type: String,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual property for status
liveClassSchema.virtual("status").get(function() {
  const now = moment().tz("UTC");
  const startDateTime = moment.tz(`${moment(this.date).format("YYYY-MM-DD")} ${this.startTime}`, "YYYY-MM-DD HH:mm", "UTC");
  const endDateTime = moment.tz(`${moment(this.date).format("YYYY-MM-DD")} ${this.endTime}`, "YYYY-MM-DD HH:mm", "UTC");
  
  if (now.isBefore(startDateTime)) {
    return "Upcoming";
  } else if (now.isBetween(startDateTime, endDateTime)) {
    return "Live";
  } else {
    return "Completed";
  }
});

// Helper to check for tutor availability
liveClassSchema.statics.isTutorAvailable = async function(tutorId, date, startTime, endTime, excludeClassId = null) {
  const startDateTime = moment.tz(`${moment(date).format("YYYY-MM-DD")} ${startTime}`, "YYYY-MM-DD HH:mm", "UTC");
  const endDateTime = moment.tz(`${moment(date).format("YYYY-MM-DD")} ${endTime}`, "YYYY-MM-DD HH:mm", "UTC");

  const query = {
    tutor: tutorId,
    date: {
      $eq: startDateTime.clone().startOf('day').toDate()
    },
    $or: [
      { // New class starts during an existing class
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
      }
    ]
  };

  if (excludeClassId) {
    query._id = { $ne: excludeClassId };
  }

  const existingClass = await this.findOne(query);
  return !existingClass;
};


export default mongoose.model("LiveClass", liveClassSchema);
