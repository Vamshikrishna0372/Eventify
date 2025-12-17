const express = require("express");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const RSVP = require("../models/RSVP"); // ✅ IMPORTANT
const { protect } = require("./auth");

const router = express.Router();

/* ======================================================
   JOIN EVENT (CREATE RSVP)
   POST /api/rsvps/:eventId
====================================================== */
router.post("/:eventId", protect, async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid Event ID" });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // ❌ Event full
    if (event.attendees.length >= event.capacity) {
      return res.status(400).json({ message: "Event is full" });
    }

    // ❌ Already RSVP'd
    const existingRSVP = await RSVP.findOne({
      userId: req.userId,
      eventId,
      status: "going",
    });

    if (existingRSVP) {
      return res.status(400).json({ message: "Already joined this event" });
    }

    // ✅ CREATE RSVP DOCUMENT (THIS CREATES COLLECTION)
    const rsvp = await RSVP.create({
      userId: req.userId,
      eventId,
      status: "going",
    });

    // ✅ Update Event attendees
    event.attendees.push(req.userId);
    await event.save();

    res.status(201).json({ success: true, rsvp });
  } catch (error) {
    console.error("RSVP error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/* ======================================================
   CANCEL RSVP
   DELETE /api/rsvps/:eventId
====================================================== */
router.delete("/:eventId", protect, async (req, res) => {
  try {
    const { eventId } = req.params;

    // Update RSVP status
    await RSVP.findOneAndUpdate(
      { userId: req.userId, eventId },
      { status: "cancelled" }
    );

    // Remove user from attendees
    await Event.findByIdAndUpdate(eventId, {
      $pull: { attendees: req.userId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Cancel RSVP error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
