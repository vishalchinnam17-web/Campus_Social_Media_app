const mongoose = require("mongoose");

// ==========================================
// USER SCHEMA
// ==========================================

const userSchema = new mongoose.Schema(
  {
    // ==========================================
    // BASIC USER INFORMATION
    // ==========================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },


    // ==========================================
    // PASSWORD RESET
    // ==========================================

    resetPasswordToken: {
      type: String,
      default: undefined,
    },

    resetPasswordExpires: {
      type: Date,
      default: undefined,
    },


    // ==========================================
    // PROFILE INFORMATION
    // ==========================================

    bio: {
      type: String,
      default: "",
      maxlength: 300,
    },

    profilePicture: {
      type: String,
      default: "",
    },

    college: {
      type: String,
      default: "",
    },

    branch: {
      type: String,
      default: "",
    },

    year: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    interests: {
      type: String,
      default: "",
    },


    // ==========================================
    // SOCIAL FEATURES
    // ==========================================

    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],


    // ==========================================
    // BLOCKED USERS
    // Used for 1-to-1 chat block/unblock
    // ==========================================

    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],


    // ==========================================
    // SAVED POSTS
    // ==========================================

    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],

  },
  {
    timestamps: true,
  }
);


// ==========================================
// EXPORT MODEL
// ==========================================

const User =
  mongoose.models.User ||
  mongoose.model(
    "User",
    userSchema
  );

module.exports = User;