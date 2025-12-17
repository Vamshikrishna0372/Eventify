const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please add a title"],
    trim: true,
    maxlength: [100, "Title cannot be more than 100 characters"],
  },
  description: {
    type: String,
    required: [true, "Please add a description"],
  },
  dateTime: {
    type: Date,
    required: [true, "Please add a date and time"],
  },
  location: {
    type: String,
    required: [true, "Please add a location"],
  },
  capacity: {
    type: Number,
    required: [true, "Please add capacity"],
    min: [1, "Capacity must be at least 1"],
  },
  image: {
    type: String,
    default: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
  },
  category: {
    type: String,
    required: [true, "Please select a category"],
    enum: [
      "workshop", "seminar", "meetup", "conference", "webinar", "social", "other",
    ],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // ✅ IMPORTANT: Correct Array Definition
  attendees: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Event", EventSchema);