const mongoose = require("mongoose");

// ==========================================
// CONVERSATION SCHEMA
// Stores a chat between exactly two users
// ==========================================

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    // Last message preview
    lastMessage: {
      type: String,
      default: "",
    },

    // Time of the latest message
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);


// ==========================================
// VALIDATION
// EXACTLY 2 PARTICIPANTS
// ==========================================

conversationSchema.pre(
  "validate",
  function (next) {
    if (
      !this.participants ||
      this.participants.length !== 2
    ) {
      return next(
        new Error(
          "A conversation must have exactly 2 participants"
        )
      );
    }

    next();
  }
);


// ==========================================
// INDEX
// Helps prevent duplicate conversations
// ==========================================

conversationSchema.index({
  participants: 1,
});


// ==========================================
// EXPORT MODEL
// ==========================================

const Conversation =
  mongoose.models.Conversation ||
  mongoose.model(
    "Conversation",
    conversationSchema
  );

module.exports = Conversation;