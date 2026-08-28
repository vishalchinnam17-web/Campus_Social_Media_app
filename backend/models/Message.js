const mongoose = require("mongoose");

// ==========================================
// MESSAGE SCHEMA
// Stores text, image and document messages
// ==========================================

const messageSchema = new mongoose.Schema(
  {
    // ======================================
    // CONVERSATION
    // ======================================

    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    // ======================================
    // SENDER
    // ======================================

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ======================================
    // TEXT MESSAGE
    // ======================================

    text: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    // ======================================
    // ATTACHMENT
    // IMAGE / PDF / DOCUMENT
    // ======================================

    attachment: {
      url: {
        type: String,
        default: "",
      },

      filename: {
        type: String,
        default: "",
      },

      mimetype: {
        type: String,
        default: "",
      },

      size: {
        type: Number,
        default: 0,
      },
    },

    // ======================================
    // MESSAGE TYPE
    // ======================================

    messageType: {
      type: String,
      enum: [
        "text",
        "image",
        "document",
      ],
      default: "text",
    },

    // ======================================
    // EDITED STATUS
    // Used when a user edits their message
    // ======================================

    edited: {
      type: Boolean,
      default: false,
    },

    // ======================================
    // USERS WHO READ THIS MESSAGE
    // ======================================

    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);


// ==========================================
// VALIDATION
// MESSAGE MUST HAVE TEXT OR ATTACHMENT
// ==========================================

messageSchema.pre(
  "validate",
  function (next) {
    const hasText =
      this.text &&
      this.text.trim().length > 0;

    const hasAttachment =
      this.attachment &&
      this.attachment.url;

    if (
      !hasText &&
      !hasAttachment
    ) {
      return next(
        new Error(
          "Message must contain text or an attachment"
        )
      );
    }

    next();
  }
);


// ==========================================
// INDEX
// Helps load messages faster
// ==========================================

messageSchema.index({
  conversation: 1,
  createdAt: 1,
});


// ==========================================
// EXPORT MODEL
// ==========================================

const Message =
  mongoose.models.Message ||
  mongoose.model(
    "Message",
    messageSchema
  );

module.exports = Message;