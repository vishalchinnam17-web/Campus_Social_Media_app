const mongoose = require("mongoose");


// ==========================================
// STORY VIEWER SCHEMA
// ==========================================

const storyViewerSchema =
  new mongoose.Schema(
    {
      user: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      viewedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      _id: false,
    }
  );


// ==========================================
// STORY LIKE SCHEMA
// ==========================================

const storyLikeSchema =
  new mongoose.Schema(
    {
      user: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      likedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      _id: false,
    }
  );


// ==========================================
// STORY REPLY SCHEMA
// ==========================================

const storyReplySchema =
  new mongoose.Schema(
    {
      user: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500,
      },

      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      _id: true,
    }
  );


// ==========================================
// STORY SCHEMA
// ==========================================

const storySchema =
  new mongoose.Schema(
    {
      // ======================================
      // STORY OWNER
      // ======================================

      user: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },


      // ======================================
      // MEDIA TYPE
      // image or video
      // ======================================

      mediaType: {
        type: String,
        enum: [
          "image",
          "video",
        ],
        required: true,
      },


      // ======================================
      // STORY MEDIA
      // Base64 data or media URL
      // ======================================

      media: {
        type: String,
        required: true,
      },


      // ======================================
      // OPTIONAL TEXT
      // ======================================

      caption: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500,
      },


      // ======================================
      // STORY VIEWS
      // ======================================

      viewers: [
        storyViewerSchema,
      ],


      // ======================================
      // STORY LIKES
      // ======================================

      likes: [
        storyLikeSchema,
      ],


      // ======================================
      // STORY REPLIES
      // ======================================

      replies: [
        storyReplySchema,
      ],


      // ======================================
      // STORY EXPIRY
      // Automatically expires after 24 hours
      // ======================================

      expiresAt: {
        type: Date,
        required: true,
      },
    },
    {
      timestamps: true,
    }
  );


// ==========================================
// TTL INDEX
// MongoDB automatically removes the story
// after expiresAt is reached
// ==========================================

storySchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  }
);


// ==========================================
// INDEX FOR FAST STORY LOOKUPS
// ==========================================

storySchema.index({
  user: 1,
  createdAt: -1,
});


// ==========================================
// MODEL
// ==========================================

const Story =
  mongoose.models.Story ||
  mongoose.model(
    "Story",
    storySchema
  );

module.exports = Story;