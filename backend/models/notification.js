const mongoose = require("mongoose");

// ==========================================
// NOTIFICATION SCHEMA
// ==========================================

const notificationSchema =
  new mongoose.Schema(
    {
      // ======================================
      // USER WHO RECEIVES NOTIFICATION
      // ======================================

      recipient: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },


      // ======================================
      // USER WHO CAUSED THE NOTIFICATION
      // ======================================

      sender: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },


      // ======================================
      // NOTIFICATION TYPE
      // ======================================

      type: {
        type: String,

        enum: [
          "like",
          "comment",
          "follow",
          "message",
        ],

        required: true,
      },


      // ======================================
      // RELATED POST
      // Used for like/comment notifications
      // ======================================

      post: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Post",

        default: null,
      },


      // ======================================
      // RELATED MESSAGE
      // Will be used for chat notifications
      // ======================================

      message: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Message",

        default: null,
      },


      // ======================================
      // READ STATUS
      // ======================================

      read: {
        type: Boolean,

        default: false,
      },
    },

    {
      timestamps: true,
    }
  );


// ==========================================
// INDEX
// Helps load notifications faster
// ==========================================

notificationSchema.index({
  recipient: 1,
  createdAt: -1,
});


// ==========================================
// MODEL
// ==========================================

const Notification =
  mongoose.models.Notification ||
  mongoose.model(
    "Notification",
    notificationSchema
  );


module.exports =
  Notification;