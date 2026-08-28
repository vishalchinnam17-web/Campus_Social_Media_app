const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const User = require("../models/user");

const authMiddleware =
  require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// EMAIL TRANSPORTER
// ==========================================

const transporter =
  nodemailer.createTransport({
    service: "gmail",

    auth: {
      user:
        process.env.EMAIL_USER,

      pass:
        process.env.EMAIL_PASS,
    },
  });


// ==========================================
// REGISTER
// POST /api/auth/register
// ==========================================

router.post(
  "/register",
  async (req, res) => {

    try {

      const {
        name,
        username,
        email,
        password,
      } = req.body;


      if (
        !name ||
        !username ||
        !email ||
        !password
      ) {
        return res.status(400).json({
          message:
            "All fields are required",
        });
      }


      const cleanEmail =
        email
          .trim()
          .toLowerCase();

      const cleanUsername =
        username
          .trim()
          .toLowerCase();


      const existingUser =
        await User.findOne({
          $or: [
            {
              email:
                cleanEmail,
            },
            {
              username:
                cleanUsername,
            },
          ],
        });


      if (existingUser) {
        return res.status(400).json({
          message:
            "Email or username already exists",
        });
      }


      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );


      const user =
        await User.create({

          name:
            name.trim(),

          username:
            cleanUsername,

          email:
            cleanEmail,

          password:
            hashedPassword,

        });


      return res.status(201).json({

        message:
          "Registration successful",

        user: {

          _id:
            user._id,

          name:
            user.name,

          username:
            user.username,

          email:
            user.email,

        },

      });

    } catch (error) {

      console.error(
        "REGISTER ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Registration failed",
      });

    }

  }
);


// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================

router.post(
  "/login",
  async (req, res) => {

    try {

      const {
        email,
        password,
      } = req.body;


      if (
        !email ||
        !password
      ) {
        return res.status(400).json({

          message:
            "Email and password are required",

        });
      }


      const user =
        await User.findOne({

          email:
            email
              .trim()
              .toLowerCase(),

        });


      if (!user) {
        return res.status(401).json({

          message:
            "Invalid email or password",

        });
      }


      const passwordMatch =
        await bcrypt.compare(
          password,
          user.password
        );


      if (!passwordMatch) {
        return res.status(401).json({

          message:
            "Invalid email or password",

        });
      }


      if (
        !process.env.JWT_SECRET
      ) {
        throw new Error(
          "JWT_SECRET is missing in .env"
        );
      }


      const token =
        jwt.sign(

          {
            id:
              user._id.toString(),
          },

          process.env.JWT_SECRET,

          {
            expiresIn: "7d",
          }

        );


      return res.status(200).json({

        message:
          "Login successful",

        token,

        user: {

          _id:
            user._id,

          name:
            user.name,

          username:
            user.username,

          email:
            user.email,

          bio:
            user.bio || "",

          profilePicture:
            user.profilePicture || "",

        },

      });

    } catch (error) {

      console.error(
        "LOGIN ERROR:",
        error
      );

      return res.status(500).json({

        message:
          error.message ||
          "Login failed",

      });

    }

  }
);


// ==========================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
//
// Sends reset link to user's email
// ==========================================

router.post(
  "/forgot-password",
  async (req, res) => {

    try {

      const {
        email,
      } = req.body;


      if (!email) {
        return res.status(400).json({

          message:
            "Email is required",

        });
      }


      const cleanEmail =
        email
          .trim()
          .toLowerCase();


      const user =
        await User.findOne({

          email:
            cleanEmail,

        });


      // Always return the same response
      // for security

      const successMessage =
        "If an account exists with this email, a password reset link has been sent.";


      if (!user) {
        return res.status(200).json({

          message:
            successMessage,

        });
      }


      // ====================================
      // CREATE SECURE RESET TOKEN
      // ====================================

      const resetToken =
        crypto
          .randomBytes(32)
          .toString("hex");


      // Hash token before storing in database

      const hashedResetToken =
        crypto
          .createHash("sha256")
          .update(resetToken)
          .digest("hex");


      user.resetPasswordToken =
        hashedResetToken;


      // Reset link expires in 15 minutes

      user.resetPasswordExpires =
        new Date(
          Date.now() +
          15 * 60 * 1000
        );


      await user.save();


      // ====================================
      // CREATE FRONTEND RESET LINK
      // ====================================

      const frontendUrl =
        process.env.FRONTEND_URL ||
        "http://localhost:5173";


      const resetLink =
        `${frontendUrl}/reset-password?token=${resetToken}`;


      // ====================================
      // SEND EMAIL
      // ====================================

      await transporter.sendMail({

        from:
          `"camPUs Support" <${process.env.EMAIL_USER}>`,

        to:
          user.email,

        subject:
          "Reset your camPUs password",

        text:
          `Hello ${user.name},

You requested a password reset.

Click the link below to create a new password:

${resetLink}

This link will expire in 15 minutes.

If you did not request a password reset, you can safely ignore this email.

camPUs Support`,


        html:
          `
          <div style="
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: auto;
            padding: 30px;
            border: 1px solid #e5e5e5;
            border-radius: 12px;
          ">

            <h2>
              Reset your camPUs password
            </h2>

            <p>
              Hello ${user.name},
            </p>

            <p>
              We received a request to reset
              your camPUs account password.
            </p>

            <p style="
              margin: 30px 0;
            ">

              <a
                href="${resetLink}"
                style="
                  display: inline-block;
                  padding: 14px 24px;
                  background: #2563eb;
                  color: white;
                  text-decoration: none;
                  border-radius: 8px;
                  font-weight: bold;
                "
              >
                Reset Password
              </a>

            </p>

            <p>
              This link expires in
              <strong>
                15 minutes
              </strong>.
            </p>

            <p>
              If you did not request this,
              you can safely ignore this email.
            </p>

            <br />

            <p>
              camPUs Support
            </p>

          </div>
          `,

      });


      return res.status(200).json({

        message:
          successMessage,

      });

    } catch (error) {

      console.error(
        "FORGOT PASSWORD ERROR:",
        error
      );

      return res.status(500).json({

        message:
          "Unable to send password reset email",

      });

    }

  }
);


// ==========================================
// RESET PASSWORD
// POST /api/auth/reset-password/:token
//
// Body:
// {
//   newPassword: "..."
// }
// ==========================================

router.post(
  "/reset-password/:token",
  async (req, res) => {

    try {

      const {
        newPassword,
      } = req.body;


      if (!newPassword) {
        return res.status(400).json({

          message:
            "New password is required",

        });
      }


      if (
        newPassword.length < 6
      ) {
        return res.status(400).json({

          message:
            "New password must be at least 6 characters",

        });
      }


      // ====================================
      // HASH RECEIVED TOKEN
      // ====================================

      const hashedToken =
        crypto
          .createHash("sha256")
          .update(
            req.params.token
          )
          .digest("hex");


      // ====================================
      // FIND VALID RESET TOKEN
      // ====================================

      const user =
        await User.findOne({

          resetPasswordToken:
            hashedToken,

          resetPasswordExpires: {
            $gt:
              new Date(),
          },

        });


      if (!user) {
        return res.status(400).json({

          message:
            "Password reset link is invalid or has expired",

        });
      }


      // ====================================
      // HASH NEW PASSWORD
      // ====================================

      const hashedPassword =
        await bcrypt.hash(
          newPassword,
          10
        );


      user.password =
        hashedPassword;


      // Remove reset token after successful reset

      user.resetPasswordToken =
        undefined;

      user.resetPasswordExpires =
        undefined;


      await user.save();


      return res.status(200).json({

        message:
          "Password reset successfully. You can now log in with your new password.",

      });

    } catch (error) {

      console.error(
        "RESET PASSWORD ERROR:",
        error
      );

      return res.status(500).json({

        message:
          "Unable to reset password",

      });

    }

  }
);


// ==========================================
// CHANGE PASSWORD
// PUT /api/auth/change-password
// ==========================================

router.put(
  "/change-password",
  authMiddleware,

  async (req, res) => {

    try {

      const {
        currentPassword,
        newPassword,
      } = req.body;


      if (
        !currentPassword ||
        !newPassword
      ) {
        return res.status(400).json({

          message:
            "Current password and new password are required",

        });
      }


      if (
        newPassword.length < 6
      ) {
        return res.status(400).json({

          message:
            "New password must be at least 6 characters",

        });
      }


      const user =
        await User.findById(
          req.user.id
        );


      if (!user) {
        return res.status(404).json({

          message:
            "User not found",

        });
      }


      const currentPasswordCorrect =
        await bcrypt.compare(

          currentPassword,

          user.password

        );


      if (
        !currentPasswordCorrect
      ) {
        return res.status(400).json({

          message:
            "Current password is incorrect",

        });
      }


      const samePassword =
        await bcrypt.compare(

          newPassword,

          user.password

        );


      if (samePassword) {
        return res.status(400).json({

          message:
            "New password must be different from your current password",

        });
      }


      const hashedPassword =
        await bcrypt.hash(
          newPassword,
          10
        );


      user.password =
        hashedPassword;


      await user.save();


      return res.status(200).json({

        message:
          "Password changed successfully",

      });

    } catch (error) {

      console.error(
        "CHANGE PASSWORD ERROR:",
        error
      );

      return res.status(500).json({

        message:
          "Unable to change password",

      });

    }

  }
);


module.exports =
  router;