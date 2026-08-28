const mongoose = require("mongoose");


// ==========================================
// COMMENT SCHEMA
// ==========================================

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    username: {
      type: String,
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);


// ==========================================
// REPORT SCHEMA
// ==========================================

const reportSchema = new mongoose.Schema(
  {
    // User who reported the post
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Reason for reporting
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);


// ==========================================
// POST SCHEMA
// ==========================================

const postSchema = new mongoose.Schema(
  {
    // ======================================
    // ORIGINAL POST OWNER
    // ======================================

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    username: {
      type: String,
      required: true,
    },


    // ======================================
    // POST TEXT
    // ======================================

    content: {
      type: String,
      default: "",
      trim: true,
    },


    // ======================================
    // SINGLE IMAGE
    // Keeps compatibility with old posts
    // ======================================

    image: {
      type: String,
      default: "",
    },


    // ======================================
    // MULTIPLE IMAGES
    // ======================================

    images: {
      type: [String],
      default: [],
    },


    // ======================================
    // SINGLE VIDEO
    // ======================================

    video: {
      type: String,
      default: "",
    },


    // ======================================
    // MULTIPLE VIDEOS
    // ======================================

    videos: {
      type: [String],
      default: [],
    },


    // ======================================
    // LIKES
    // ======================================

    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],


    // ======================================
    // COMMENTS
    // ======================================

    comments: [
      commentSchema,
    ],


    // ======================================
    // REPOSTS
    // Users who reposted this post
    // ======================================

    repostedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],


    // ======================================
    // REPORTS
    // Reports are stored for future moderation
    // ======================================

    reports: [
      reportSchema,
    ],
  },
  {
    timestamps: true,
  }
);


// ==========================================
// INDEXES
// ==========================================

// Helps check repost status efficiently

postSchema.index({
  repostedBy: 1,
});


// Helps find reports by reporting user

postSchema.index({
  "reports.user": 1,
});


// ==========================================
// MODEL
// ==========================================

const Post =
  mongoose.models.Post ||
  mongoose.model(
    "Post",
    postSchema
  );

module.exports = Post;