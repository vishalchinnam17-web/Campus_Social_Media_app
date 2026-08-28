const express = require("express");

const Notification =
  require("../models/Notification");

const authMiddleware =
  require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// GET ALL NOTIFICATIONS
// GET /api/notifications
// ==========================================

router.get(
  "/",
  authMiddleware,
  async (req, res) => {
    try {
      const notifications =
        await Notification.find({
          recipient:
            req.user.id,
        })
          .populate(
            "sender",
            "name username profilePicture"
          )
          .populate(
            "post",
            "content"
          )
          .sort({
            createdAt: -1,
          });

      res.json(notifications);

    } catch (error) {
      console.error(
        "GET NOTIFICATIONS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error fetching notifications",
      });
    }
  }
);


// ==========================================
// GET UNREAD NOTIFICATION COUNT
// GET /api/notifications/unread-count
// ==========================================

router.get(
  "/unread-count",
  authMiddleware,
  async (req, res) => {
    try {
      const count =
        await Notification.countDocuments({
          recipient:
            req.user.id,

          read: false,
        });

      res.json({
        count,
      });

    } catch (error) {
      console.error(
        "UNREAD COUNT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error fetching unread notifications",
      });
    }
  }
);


// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// PUT /api/notifications/read
// ==========================================

router.put(
  "/read",
  authMiddleware,
  async (req, res) => {
    try {
      await Notification.updateMany(
        {
          recipient:
            req.user.id,
        },
        {
          read: true,
        }
      );

      res.json({
        message:
          "Notifications marked as read",
      });

    } catch (error) {
      console.error(
        "MARK READ ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error updating notifications",
      });
    }
  }
);


module.exports = router;