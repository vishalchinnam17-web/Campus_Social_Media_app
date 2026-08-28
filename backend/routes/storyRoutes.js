const express = require("express");

const Story =
  require("../models/Story");

const authMiddleware =
  require("../middleware/authMiddleware");


const router =
  express.Router();


// ==========================================
// CREATE STORY
// ==========================================
// POST /api/stories
// ==========================================

router.post(
  "/",
  authMiddleware,
  async (req, res) => {
    try {

      const {
        mediaType,
        media,
        caption,
      } = req.body;


      if (
        mediaType !== "image" &&
        mediaType !== "video"
      ) {
        return res.status(400).json({
          message:
            "Story media type must be image or video",
        });
      }


      if (
        !media ||
        !media.trim()
      ) {
        return res.status(400).json({
          message:
            "Story media is required",
        });
      }


      const expiresAt =
        new Date(
          Date.now() +
          24 * 60 * 60 * 1000
        );


      const story =
        await Story.create({
          user: req.user.id,

          mediaType,

          media,

          caption:
            caption?.trim() || "",

          expiresAt,
        });


      await story.populate(
        "user",
        "name username profilePicture"
      );


      return res.status(201).json(
        story
      );

    } catch (error) {

      console.error(
        "CREATE STORY ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to create story",
      });

    }
  }
);


// ==========================================
// GET ACTIVE STORIES
// ==========================================
// GET /api/stories
// ==========================================

router.get(
  "/",
  authMiddleware,
  async (req, res) => {
    try {

      const now =
        new Date();


      const stories =
        await Story.find({
          expiresAt: {
            $gt: now,
          },
        })
          .populate(
            "user",
            "name username profilePicture"
          )
          .sort({
            createdAt: -1,
          });


      const groupedStories =
        [];

      const userStoryMap =
        new Map();


      stories.forEach(
        (story) => {

          if (!story.user) {
            return;
          }

          const userId =
            story.user._id.toString();


          if (
            !userStoryMap.has(
              userId
            )
          ) {

            const group = {
              user: story.user,

              stories: [],

              hasUnseen: false,

              isCurrentUser:
                userId ===
                req.user.id.toString(),
            };


            userStoryMap.set(
              userId,
              group
            );

            groupedStories.push(
              group
            );
          }


          const group =
            userStoryMap.get(
              userId
            );


          const hasViewed =
            story.viewers.some(
              (viewer) =>
                viewer.user
                  .toString() ===
                req.user.id.toString()
            );


          if (!hasViewed) {
            group.hasUnseen = true;
          }


          // Add information useful for
          // like button in frontend

          const likedByCurrentUser =
            story.likes.some(
              (like) =>
                like.user
                  .toString() ===
                req.user.id.toString()
            );


          const storyData =
            story.toObject();

          storyData.likesCount =
            story.likes.length;

          storyData.likedByCurrentUser =
            likedByCurrentUser;

          storyData.repliesCount =
            story.replies.length;


          group.stories.push(
            storyData
          );

        }
      );


      // Current user's stories first

      groupedStories.sort(
        (a, b) => {

          if (a.isCurrentUser) {
            return -1;
          }

          if (b.isCurrentUser) {
            return 1;
          }

          return 0;

        }
      );


      return res.json(
        groupedStories
      );

    } catch (error) {

      console.error(
        "GET STORIES ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load stories",
      });

    }
  }
);


// ==========================================
// LIKE / UNLIKE STORY
// ==========================================
// PUT /api/stories/:id/like
// ==========================================

router.put(
  "/:id/like",
  authMiddleware,
  async (req, res) => {
    try {

      const story =
        await Story.findById(
          req.params.id
        );


      if (!story) {
        return res.status(404).json({
          message:
            "Story not found",
        });
      }


      if (
        story.expiresAt <=
        new Date()
      ) {
        return res.status(404).json({
          message:
            "Story has expired",
        });
      }


      const userId =
        req.user.id.toString();


      const likeIndex =
        story.likes.findIndex(
          (like) =>
            like.user.toString() ===
            userId
        );


      let liked;


      // ======================================
      // UNLIKE
      // ======================================

      if (likeIndex !== -1) {

        story.likes.splice(
          likeIndex,
          1
        );

        liked = false;

      }

      // ======================================
      // LIKE
      // ======================================

      else {

        story.likes.push({
          user: req.user.id,
        });

        liked = true;

      }


      await story.save();


      return res.json({
        message:
          liked
            ? "Story liked"
            : "Story unliked",

        liked,

        likesCount:
          story.likes.length,
      });

    } catch (error) {

      console.error(
        "LIKE STORY ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update story like",
      });

    }
  }
);


// ==========================================
// SEND STORY REPLY
// ==========================================
// POST /api/stories/:id/reply
// ==========================================

router.post(
  "/:id/reply",
  authMiddleware,
  async (req, res) => {
    try {

      const text =
        req.body.text?.trim();


      if (!text) {
        return res.status(400).json({
          message:
            "Reply cannot be empty",
        });
      }


      if (
        text.length > 500
      ) {
        return res.status(400).json({
          message:
            "Reply cannot exceed 500 characters",
        });
      }


      const story =
        await Story.findById(
          req.params.id
        );


      if (!story) {
        return res.status(404).json({
          message:
            "Story not found",
        });
      }


      if (
        story.expiresAt <=
        new Date()
      ) {
        return res.status(404).json({
          message:
            "Story has expired",
        });
      }


      story.replies.push({
        user: req.user.id,

        text,
      });


      await story.save();


      const newReply =
        story.replies[
          story.replies.length - 1
        ];


      await Story.populate(
        newReply,
        {
          path: "user",
          select:
            "name username profilePicture",
        }
      );


      return res.status(201).json({
        message:
          "Reply sent successfully",

        reply:
          newReply,
      });

    } catch (error) {

      console.error(
        "STORY REPLY ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to send story reply",
      });

    }
  }
);


// ==========================================
// GET STORY REPLIES
// ONLY STORY OWNER
// ==========================================
// GET /api/stories/:id/replies
// ==========================================

router.get(
  "/:id/replies",
  authMiddleware,
  async (req, res) => {
    try {

      const story =
        await Story.findById(
          req.params.id
        )
          .populate(
            "replies.user",
            "name username profilePicture"
          );


      if (!story) {
        return res.status(404).json({
          message:
            "Story not found",
        });
      }


      if (
        story.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only view replies to your own story",
        });
      }


      return res.json({
        count:
          story.replies.length,

        replies:
          story.replies,
      });

    } catch (error) {

      console.error(
        "GET STORY REPLIES ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load story replies",
      });

    }
  }
);


// ==========================================
// MARK STORY AS VIEWED
// ==========================================
// PUT /api/stories/:id/view
// ==========================================

router.put(
  "/:id/view",
  authMiddleware,
  async (req, res) => {
    try {

      const story =
        await Story.findById(
          req.params.id
        );


      if (!story) {
        return res.status(404).json({
          message:
            "Story not found",
        });
      }


      if (
        story.expiresAt <=
        new Date()
      ) {
        return res.status(404).json({
          message:
            "Story has expired",
        });
      }


      const userId =
        req.user.id.toString();


      const alreadyViewed =
        story.viewers.some(
          (viewer) =>
            viewer.user
              .toString() ===
            userId
        );


      if (!alreadyViewed) {

        story.viewers.push({
          user: req.user.id,
        });

        await story.save();

      }


      return res.json({
        message:
          "Story marked as viewed",
      });

    } catch (error) {

      console.error(
        "VIEW STORY ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update story view",
      });

    }
  }
);


// ==========================================
// GET STORY VIEWERS
// ONLY STORY OWNER
// ==========================================
// GET /api/stories/:id/viewers
// ==========================================

router.get(
  "/:id/viewers",
  authMiddleware,
  async (req, res) => {
    try {

      const story =
        await Story.findById(
          req.params.id
        )
          .populate(
            "viewers.user",
            "name username profilePicture"
          );


      if (!story) {
        return res.status(404).json({
          message:
            "Story not found",
        });
      }


      if (
        story.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You cannot view this story's viewers",
        });
      }


      return res.json({
        count:
          story.viewers.length,

        viewers:
          story.viewers,
      });

    } catch (error) {

      console.error(
        "GET STORY VIEWERS ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load story viewers",
      });

    }
  }
);


// ==========================================
// DELETE STORY
// ONLY STORY OWNER
// ==========================================
// DELETE /api/stories/:id
// ==========================================

router.delete(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {

      const story =
        await Story.findById(
          req.params.id
        );


      if (!story) {
        return res.status(404).json({
          message:
            "Story not found",
        });
      }


      if (
        story.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only delete your own story",
        });
      }


      await Story.findByIdAndDelete(
        story._id
      );


      return res.json({
        message:
          "Story deleted successfully",
      });

    } catch (error) {

      console.error(
        "DELETE STORY ERROR:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to delete story",
      });

    }
  }
);


module.exports =
  router;