const express = require("express");

const router = express.Router();

const multer = require("multer");

const Conversation =
  require("../models/conversation");

const Message =
  require("../models/message");

const User =
  require("../models/user");

const authMiddleware =
  require("../middleware/authMiddleware");


// ==========================================
// MULTER CONFIGURATION
// ==========================================

const storage =
  multer.memoryStorage();

const upload =
  multer({
    storage,

    limits: {
      fileSize:
        10 * 1024 * 1024,
    },
  });


// ==========================================
// GET BLOCKED USERS
// GET /api/chats/blocked
// ==========================================

router.get(
  "/blocked",
  authMiddleware,
  async (req, res) => {
    try {

      const user =
        await User.findById(
          req.user.id
        )
          .populate(
            "blockedUsers",
            "name username profilePicture"
          );

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json({
        blockedUsers:
          user.blockedUsers || [],
      });

    } catch (error) {

      console.error(
        "GET BLOCKED USERS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to load blocked users",
      });
    }
  }
);


// ==========================================
// BLOCK USER
// POST /api/chats/:userId/block
// ==========================================

router.post(
  "/:userId/block",
  authMiddleware,
  async (req, res) => {
    try {

      const currentUserId =
        req.user.id;

      const otherUserId =
        req.params.userId;

      if (
        String(currentUserId) ===
        String(otherUserId)
      ) {
        return res.status(400).json({
          message:
            "You cannot block yourself",
        });
      }

      const otherUser =
        await User.findById(
          otherUserId
        );

      if (!otherUser) {
        return res.status(404).json({
          message:
            "User not found",
        });
      }

      await User.findByIdAndUpdate(
        currentUserId,
        {
          $addToSet: {
            blockedUsers:
              otherUserId,
          },
        }
      );

      res.json({
        message:
          "User blocked successfully",
      });

    } catch (error) {

      console.error(
        "BLOCK USER ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to block user",
      });
    }
  }
);


// ==========================================
// UNBLOCK USER
// POST /api/chats/:userId/unblock
// ==========================================

router.post(
  "/:userId/unblock",
  authMiddleware,
  async (req, res) => {
    try {

      const currentUserId =
        req.user.id;

      const otherUserId =
        req.params.userId;

      await User.findByIdAndUpdate(
        currentUserId,
        {
          $pull: {
            blockedUsers:
              otherUserId,
          },
        }
      );

      res.json({
        message:
          "User unblocked successfully",
      });

    } catch (error) {

      console.error(
        "UNBLOCK USER ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to unblock user",
      });
    }
  }
);


// ==========================================
// CREATE OR GET CONVERSATION
// POST /api/chats/:userId
// ==========================================

router.post(
  "/:userId",
  authMiddleware,
  async (req, res) => {
    try {

      const currentUserId =
        req.user.id;

      const otherUserId =
        req.params.userId;

      if (
        String(currentUserId) ===
        String(otherUserId)
      ) {
        return res.status(400).json({
          message:
            "You cannot chat with yourself",
        });
      }

      const otherUser =
        await User.findById(
          otherUserId
        ).select(
          "name username profilePicture"
        );

      if (!otherUser) {
        return res.status(404).json({
          message:
            "User not found",
        });
      }

      let conversation =
        await Conversation.findOne({
          participants: {
            $all: [
              currentUserId,
              otherUserId,
            ],
          },
        })
          .populate(
            "participants",
            "name username profilePicture"
          );

      if (!conversation) {

        conversation =
          await Conversation.create({
            participants: [
              currentUserId,
              otherUserId,
            ],
          });

        conversation =
          await conversation.populate(
            "participants",
            "name username profilePicture"
          );
      }

      res.json({
        conversation,
      });

    } catch (error) {

      console.error(
        "CREATE CHAT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to create chat",
      });
    }
  }
);


// ==========================================
// GET ALL CONVERSATIONS
// GET /api/chats
// ==========================================

router.get(
  "/",
  authMiddleware,
  async (req, res) => {
    try {

      const conversations =
        await Conversation.find({
          participants:
            req.user.id,
        })
          .populate(
            "participants",
            "name username profilePicture"
          )
          .sort({
            lastMessageAt: -1,
          });

      res.json(
        conversations
      );

    } catch (error) {

      console.error(
        "GET CHATS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to load chats",
      });
    }
  }
);


// ==========================================
// GET MESSAGES
// GET /api/chats/:conversationId/messages
// ==========================================

router.get(
  "/:conversationId/messages",
  authMiddleware,
  async (req, res) => {
    try {

      const conversation =
        await Conversation.findOne({
          _id:
            req.params.conversationId,

          participants:
            req.user.id,
        });

      if (!conversation) {
        return res.status(404).json({
          message:
            "Conversation not found",
        });
      }

      const messages =
        await Message.find({
          conversation:
            conversation._id,
        })
          .populate(
            "sender",
            "name username profilePicture"
          )
          .sort({
            createdAt: 1,
          });

      await Message.updateMany(
        {
          conversation:
            conversation._id,

          sender: {
            $ne:
              req.user.id,
          },

          readBy: {
            $ne:
              req.user.id,
          },
        },
        {
          $addToSet: {
            readBy:
              req.user.id,
          },
        }
      );

      res.json(
        messages
      );

    } catch (error) {

      console.error(
        "GET MESSAGES ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to load messages",
      });
    }
  }
);


// ==========================================
// SEND MESSAGE
// TEXT / IMAGE / DOCUMENT
// POST /api/chats/:conversationId/messages
// ==========================================

router.post(
  "/:conversationId/messages",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {

      const text =
        req.body.text?.trim() || "";

      const file =
        req.file;

      if (
        !text &&
        !file
      ) {
        return res.status(400).json({
          message:
            "Message cannot be empty",
        });
      }

      const conversation =
        await Conversation.findOne({
          _id:
            req.params.conversationId,

          participants:
            req.user.id,
        });

      if (!conversation) {
        return res.status(404).json({
          message:
            "Conversation not found",
        });
      }


      // ======================================
      // CHECK IF CURRENT USER BLOCKED OTHER USER
      // ======================================

      const currentUser =
        await User.findById(
          req.user.id
        );

      const otherUserId =
        conversation.participants.find(
          (participant) =>
            String(participant) !==
            String(req.user.id)
        );

      if (
        currentUser?.blockedUsers?.some(
          (id) =>
            String(id) ===
            String(otherUserId)
        )
      ) {
        return res.status(403).json({
          message:
            "Unblock this user before sending a message",
        });
      }


      // ======================================
      // PREPARE ATTACHMENT
      // ======================================

      let attachment = {
        url: "",
        filename: "",
        mimetype: "",
        size: 0,
      };

      let messageType =
        "text";

      if (file) {

        const base64 =
          file.buffer.toString(
            "base64"
          );

        attachment = {
          url:
            `data:${file.mimetype};base64,${base64}`,

          filename:
            file.originalname,

          mimetype:
            file.mimetype,

          size:
            file.size,
        };

        if (
          file.mimetype.startsWith(
            "image/"
          )
        ) {
          messageType =
            "image";

        } else {
          messageType =
            "document";
        }
      }


      // ======================================
      // CREATE MESSAGE
      // ======================================

      let message =
        await Message.create({
          conversation:
            conversation._id,

          sender:
            req.user.id,

          text,

          attachment,

          messageType,

          readBy: [
            req.user.id,
          ],
        });


      // ======================================
      // UPDATE LAST MESSAGE
      // ======================================

      if (
        messageType === "image"
      ) {
        conversation.lastMessage =
          "📷 Photo";

      } else if (
        messageType ===
        "document"
      ) {
        conversation.lastMessage =
          `📄 ${file.originalname}`;

      } else {
        conversation.lastMessage =
          text;
      }

      conversation.lastMessageAt =
        new Date();

      await conversation.save();


      message =
        await message.populate(
          "sender",
          "name username profilePicture"
        );

      res.status(201).json(
        message
      );

    } catch (error) {

      console.error(
        "SEND MESSAGE ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to send message",
      });
    }
  }
);


// ==========================================
// EDIT MESSAGE
// PUT /api/chats/:conversationId/messages/:messageId
// ==========================================

router.put(
  "/:conversationId/messages/:messageId",
  authMiddleware,
  async (req, res) => {
    try {

      const text =
        req.body.text?.trim();

      if (!text) {
        return res.status(400).json({
          message:
            "Message cannot be empty",
        });
      }

      const conversation =
        await Conversation.findOne({
          _id:
            req.params.conversationId,

          participants:
            req.user.id,
        });

      if (!conversation) {
        return res.status(404).json({
          message:
            "Conversation not found",
        });
      }

      const message =
        await Message.findOne({
          _id:
            req.params.messageId,

          conversation:
            conversation._id,

          sender:
            req.user.id,
        });

      if (!message) {
        return res.status(404).json({
          message:
            "Message not found or you cannot edit it",
        });
      }

      message.text =
        text;

      message.edited =
        true;

      await message.save();


      // UPDATE CHAT PREVIEW IF THIS IS LAST MESSAGE

      const lastMessage =
        await Message.findOne({
          conversation:
            conversation._id,
        })
          .sort({
            createdAt: -1,
          });

      if (
        lastMessage &&
        String(lastMessage._id) ===
        String(message._id)
      ) {
        conversation.lastMessage =
          text;

        await conversation.save();
      }


      const updatedMessage =
        await message.populate(
          "sender",
          "name username profilePicture"
        );

      res.json(
        updatedMessage
      );

    } catch (error) {

      console.error(
        "EDIT MESSAGE ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to edit message",
      });
    }
  }
);


// ==========================================
// DELETE MESSAGE
// DELETE /api/chats/:conversationId/messages/:messageId
// ==========================================

router.delete(
  "/:conversationId/messages/:messageId",
  authMiddleware,
  async (req, res) => {
    try {

      const conversation =
        await Conversation.findOne({
          _id:
            req.params.conversationId,

          participants:
            req.user.id,
        });

      if (!conversation) {
        return res.status(404).json({
          message:
            "Conversation not found",
        });
      }

      const message =
        await Message.findOne({
          _id:
            req.params.messageId,

          conversation:
            conversation._id,
        });

      if (!message) {
        return res.status(404).json({
          message:
            "Message not found",
        });
      }

      if (
        String(message.sender) !==
        String(req.user.id)
      ) {
        return res.status(403).json({
          message:
            "You can only delete your own messages",
        });
      }

      await Message.deleteOne({
        _id:
          message._id,
      });


      const lastMessage =
        await Message.findOne({
          conversation:
            conversation._id,
        })
          .sort({
            createdAt: -1,
          });

      if (lastMessage) {

        if (
          lastMessage.messageType ===
          "image"
        ) {
          conversation.lastMessage =
            "📷 Photo";

        } else if (
          lastMessage.messageType ===
          "document"
        ) {
          conversation.lastMessage =
            `📄 ${
              lastMessage.attachment
                ?.filename ||
              "Document"
            }`;

        } else {
          conversation.lastMessage =
            lastMessage.text || "";
        }

        conversation.lastMessageAt =
          lastMessage.createdAt;

      } else {

        conversation.lastMessage =
          "";

        conversation.lastMessageAt =
          new Date();
      }

      await conversation.save();

      res.json({
        message:
          "Message deleted successfully",

        deletedMessageId:
          req.params.messageId,
      });

    } catch (error) {

      console.error(
        "DELETE MESSAGE ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to delete message",
      });
    }
  }
);


// ==========================================
// DELETE ENTIRE CHAT
// DELETE /api/chats/:conversationId
// ==========================================

router.delete(
  "/:conversationId",
  authMiddleware,
  async (req, res) => {
    try {

      const conversation =
        await Conversation.findOne({
          _id:
            req.params.conversationId,

          participants:
            req.user.id,
        });

      if (!conversation) {
        return res.status(404).json({
          message:
            "Conversation not found",
        });
      }


      // DELETE ALL MESSAGES

      await Message.deleteMany({
        conversation:
          conversation._id,
      });


      // DELETE CONVERSATION

      await Conversation.deleteOne({
        _id:
          conversation._id,
      });

      res.json({
        message:
          "Chat deleted successfully",
      });

    } catch (error) {

      console.error(
        "DELETE CHAT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to delete chat",
      });
    }
  }
);


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;