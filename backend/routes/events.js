const express = require("express");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const { protect } = require("./auth"); // must export protect middleware

const router = express.Router();

/* =========================================================
   ⚠️ STATIC / SPECIFIC ROUTES (MUST COME FIRST)
   ========================================================= */

// ✅ GET EVENTS CREATED BY LOGGED-IN USER
router.get("/my-events", protect, async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.userId })
      .sort({ dateTime: -1 });

    res.json(events);
  } catch (error) {
    console.error("Error fetching my-events:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ✅ GET EVENTS USER HAS RSVPed TO
router.get("/my-rsvps", protect, async (req, res) => {
  try {
    const events = await Event.find({ attendees: req.userId })
      .sort({ dateTime: 1 });

    res.json(events);
  } catch (error) {
    console.error("Error fetching my-rsvps:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/* =========================================================
   GENERAL ROUTES
   ========================================================= */

// ✅ GET ALL EVENTS (PUBLIC)
router.get("/", async (req, res) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name")
      .sort({ dateTime: 1 });

    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ✅ CREATE EVENT (PROTECTED)
router.post("/", protect, async (req, res) => {
  try {
    const event = await Event.create({
      ...req.body,
      createdBy: req.userId,
      attendees: [],
    });

    res.status(201).json(event);
  } catch (error) {
    console.error("Create event error:", error);
    res.status(400).json({ message: "Invalid event data" });
  }
});

/* =========================================================
   DYNAMIC ROUTES (MUST COME LAST)
   ========================================================= */

// ✅ GET SINGLE EVENT (PUBLIC)
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = await Event.findById(req.params.id)
      .populate("createdBy", "name")
      .populate("attendees", "name email");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ✅ UPDATE EVENT (ONLY CREATOR)
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // 🔐 Ownership check
    if (event.createdBy.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized to update this event" });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedEvent);
  } catch (error) {
    console.error("Update event error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ✅ DELETE EVENT (ONLY CREATOR)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // 🔐 Ownership check
    if (event.createdBy.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized to delete this event" });
    }

    await event.deleteOne();
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Delete event error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
