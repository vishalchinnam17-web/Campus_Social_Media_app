const express = require("express");

const router = express.Router();

const Post = require("../models/post");
const User = require("../models/user");
const Notification = require(
  "../models/Notification"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);


// ==========================================
// GET ALL POSTS
// GET /api/posts
// ==========================================

router.get(
  "/",
  async (req, res) => {
    try {
      const posts =
        await Post.find()
          .sort({
            createdAt: -1,
          })
          .lean();

      const formattedPosts =
        posts.map(
          (post) => ({
            ...post,

            likedBy:
              Array.isArray(
                post.likedBy
              )
                ? post.likedBy
                : [],

            likes:
              Array.isArray(
                post.likedBy
              )
                ? post.likedBy.length
                : 0,

            liked: false,

            comments:
              Array.isArray(
                post.comments
              )
                ? post.comments
                : [],

            images:
              Array.isArray(
                post.images
              )
                ? post.images
                : [],

            videos:
              Array.isArray(
                post.videos
              )
                ? post.videos
                : [],

            repostedBy:
              Array.isArray(
                post.repostedBy
              )
                ? post.repostedBy
                : [],

            reposts:
              Array.isArray(
                post.repostedBy
              )
                ? post.repostedBy.length
                : 0,

            reposted: false,
          })
        );

      res.status(200).json(
        formattedPosts
      );

    } catch (error) {
      console.error(
        "FETCH POSTS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error fetching posts",
      });
    }
  }
);


// ==========================================
// CREATE POST
// POST /api/posts
// ==========================================

router.post(
  "/",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        content,
        image,
        images,
        video,
        videos,
      } = req.body;


      // ======================================
      // CLEAN DATA
      // ======================================

      const cleanContent =
        typeof content === "string"
          ? content.trim()
          : "";

      const cleanImage =
        typeof image === "string"
          ? image
          : "";

      const cleanImages =
        Array.isArray(images)
          ? images.filter(
              (item) =>
                typeof item ===
                  "string" &&
                item.trim()
            )
          : [];

      const cleanVideo =
        typeof video === "string"
          ? video
          : "";

      const cleanVideos =
        Array.isArray(videos)
          ? videos.filter(
              (item) =>
                typeof item ===
                  "string" &&
                item.trim()
            )
          : [];


      // ======================================
      // VALIDATE POST
      // ======================================

      if (
        !cleanContent &&
        !cleanImage &&
        cleanImages.length === 0 &&
        !cleanVideo &&
        cleanVideos.length === 0
      ) {
        return res.status(400).json({
          message:
            "Post cannot be empty",
        });
      }


      // ======================================
      // MAXIMUM MEDIA LIMITS
      // ======================================

      if (
        cleanImages.length > 5
      ) {
        return res.status(400).json({
          message:
            "Maximum 5 images allowed",
        });
      }

      if (
        cleanVideos.length > 5
      ) {
        return res.status(400).json({
          message:
            "Maximum 5 videos allowed",
        });
      }


      // ======================================
      // GET USER
      // ======================================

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


      // ======================================
      // CREATE POST
      // ======================================

      const post =
        new Post({
          user: user._id,

          name: user.name,

          username:
            user.username,

          content:
            cleanContent,

          image:
            cleanImage,

          images:
            cleanImages,

          video:
            cleanVideo,

          videos:
            cleanVideos,

          likedBy: [],

          comments: [],

          repostedBy: [],

          reports: [],
        });


      await post.save();


      const newPost =
        post.toObject();


      res.status(201).json({
        ...newPost,

        likes: 0,

        liked: false,

        reposts: 0,

        reposted: false,
      });

    } catch (error) {
      console.error(
        "CREATE POST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error creating post",
      });
    }
  }
);


// ==========================================
// LIKE / UNLIKE POST
// PUT /api/posts/:id/like
// ==========================================

router.put(
  "/:id/like",
  authMiddleware,
  async (req, res) => {
    try {
      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }

      const userId =
        req.user.id;

      if (
        !Array.isArray(
          post.likedBy
        )
      ) {
        post.likedBy = [];
      }

      const alreadyLiked =
        post.likedBy.some(
          (id) =>
            id.toString() ===
            userId.toString()
        );


      // ======================================
      // UNLIKE
      // ======================================

      if (alreadyLiked) {
        post.likedBy =
          post.likedBy.filter(
            (id) =>
              id.toString() !==
              userId.toString()
          );

        await Notification.deleteOne({
          recipient:
            post.user,

          sender:
            userId,

          type:
            "like",

          post:
            post._id,
        });

      } else {

        // ====================================
        // LIKE
        // ====================================

        post.likedBy.push(
          userId
        );

        if (
          post.user.toString() !==
          userId.toString()
        ) {
          await Notification.create({
            recipient:
              post.user,

            sender:
              userId,

            type:
              "like",

            post:
              post._id,
          });
        }
      }


      await post.save();


      const updatedPost =
        post.toObject();


      res.status(200).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy.length,

        liked:
          !alreadyLiked,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,
      });

    } catch (error) {
      console.error(
        "LIKE ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error liking post",
      });
    }
  }
);


// ==========================================
// REPOST POST
// POST /api/posts/:id/repost
// ==========================================

router.post(
  "/:id/repost",
  authMiddleware,
  async (req, res) => {
    try {
      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      const userId =
        req.user.id;


      // ======================================
      // INITIALIZE REPOST ARRAY
      // ======================================

      if (
        !Array.isArray(
          post.repostedBy
        )
      ) {
        post.repostedBy = [];
      }


      // ======================================
      // CHECK IF ALREADY REPOSTED
      // ======================================

      const alreadyReposted =
        post.repostedBy.some(
          (id) =>
            id.toString() ===
            userId.toString()
        );


      if (alreadyReposted) {
        return res.status(400).json({
          message:
            "You already reposted this post",
        });
      }


      // ======================================
      // ADD REPOST
      // ======================================

      post.repostedBy.push(
        userId
      );


      await post.save();


      const updatedPost =
        post.toObject();


      res.status(200).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy
            ?.length || 0,

        liked:
          updatedPost.likedBy?.some(
            (id) =>
              id.toString() ===
              userId.toString()
          ) || false,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,

        reposted: true,

        message:
          "Post reposted successfully",
      });

    } catch (error) {
      console.error(
        "REPOST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error reposting post",
      });
    }
  }
);


// ==========================================
// UNDO REPOST
// DELETE /api/posts/:id/repost
// ==========================================

router.delete(
  "/:id/repost",
  authMiddleware,
  async (req, res) => {
    try {
      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      const userId =
        req.user.id;


      if (
        !Array.isArray(
          post.repostedBy
        )
      ) {
        post.repostedBy = [];
      }


      // ======================================
      // CHECK REPOST STATUS
      // ======================================

      const alreadyReposted =
        post.repostedBy.some(
          (id) =>
            id.toString() ===
            userId.toString()
        );


      if (!alreadyReposted) {
        return res.status(400).json({
          message:
            "You have not reposted this post",
        });
      }


      // ======================================
      // REMOVE REPOST
      // ======================================

      post.repostedBy =
        post.repostedBy.filter(
          (id) =>
            id.toString() !==
            userId.toString()
        );


      await post.save();


      const updatedPost =
        post.toObject();


      res.status(200).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy
            ?.length || 0,

        liked:
          updatedPost.likedBy?.some(
            (id) =>
              id.toString() ===
              userId.toString()
          ) || false,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,

        reposted: false,

        message:
          "Repost removed successfully",
      });

    } catch (error) {
      console.error(
        "UNDO REPOST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error removing repost",
      });
    }
  }
);


// ==========================================
// REPORT POST
// POST /api/posts/:id/report
// ==========================================

router.post(
  "/:id/report",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        reason,
      } = req.body;


      // ======================================
      // VALIDATE REASON
      // ======================================

      const cleanReason =
        typeof reason === "string"
          ? reason.trim()
          : "";


      if (!cleanReason) {
        return res.status(400).json({
          message:
            "Report reason is required",
        });
      }


      if (
        cleanReason.length > 300
      ) {
        return res.status(400).json({
          message:
            "Report reason is too long",
        });
      }


      // ======================================
      // FIND POST
      // ======================================

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      const userId =
        req.user.id;


      // ======================================
      // INITIALIZE REPORTS
      // ======================================

      if (
        !Array.isArray(
          post.reports
        )
      ) {
        post.reports = [];
      }


      // ======================================
      // PREVENT DUPLICATE REPORT
      // One report per user per post
      // ======================================

      const alreadyReported =
        post.reports.some(
          (report) =>
            report.user &&
            report.user.toString() ===
            userId.toString()
        );


      if (alreadyReported) {
        return res.status(400).json({
          message:
            "You have already reported this post",
        });
      }


      // ======================================
      // ADD REPORT
      // ======================================

      post.reports.push({
        user:
          userId,

        reason:
          cleanReason,
      });


      await post.save();


      res.status(200).json({
        message:
          "Post reported successfully",
      });

    } catch (error) {
      console.error(
        "REPORT POST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error reporting post",
      });
    }
  }
);


// ==========================================
// ADD COMMENT
// POST /api/posts/:id/comment
// ==========================================

router.post(
  "/:id/comment",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        text,
      } = req.body;


      // ======================================
      // VALIDATE COMMENT
      // ======================================

      if (
        !text ||
        !text.trim()
      ) {
        return res.status(400).json({
          message:
            "Comment cannot be empty",
        });
      }


      // ======================================
      // FIND POST
      // ======================================

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      // ======================================
      // FIND USER
      // ======================================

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


      // ======================================
      // ADD COMMENT
      // ======================================

      post.comments.push({
        user:
          user._id,

        name:
          user.name,

        username:
          user.username,

        text:
          text.trim(),
      });


      await post.save();


      // ======================================
      // CREATE COMMENT NOTIFICATION
      // ======================================

      if (
        post.user.toString() !==
        user._id.toString()
      ) {
        await Notification.create({
          recipient:
            post.user,

          sender:
            user._id,

          type:
            "comment",

          post:
            post._id,
        });
      }


      const updatedPost =
        post.toObject();


      res.status(201).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy
            ?.length || 0,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,
      });

    } catch (error) {
      console.error(
        "COMMENT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error adding comment",
      });
    }
  }
);


// ==========================================
// EDIT COMMENT
// PUT /api/posts/:id/comment/:commentId
// ==========================================

router.put(
  "/:id/comment/:commentId",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        text,
      } = req.body;


      // ======================================
      // VALIDATE COMMENT TEXT
      // ======================================

      if (
        !text ||
        !text.trim()
      ) {
        return res.status(400).json({
          message:
            "Comment cannot be empty",
        });
      }


      // ======================================
      // FIND POST
      // ======================================

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      // ======================================
      // FIND COMMENT
      // ======================================

      const comment =
        post.comments.id(
          req.params.commentId
        );

      if (!comment) {
        return res.status(404).json({
          message:
            "Comment not found",
        });
      }


      // ======================================
      // CHECK COMMENT OWNER
      // ======================================

      if (
        comment.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only edit your own comments",
        });
      }


      // ======================================
      // UPDATE COMMENT
      // ======================================

      comment.text =
        text.trim();


      await post.save();


      const updatedPost =
        post.toObject();


      res.status(200).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy
            ?.length || 0,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,
      });

    } catch (error) {
      console.error(
        "EDIT COMMENT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error editing comment",
      });
    }
  }
);


// ==========================================
// DELETE COMMENT
// DELETE /api/posts/:id/comment/:commentId
// ==========================================

router.delete(
  "/:id/comment/:commentId",
  authMiddleware,
  async (req, res) => {
    try {
      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      const comment =
        post.comments.id(
          req.params.commentId
        );

      if (!comment) {
        return res.status(404).json({
          message:
            "Comment not found",
        });
      }


      // ======================================
      // CHECK COMMENT OWNER
      // ======================================

      if (
        comment.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only delete your own comments",
        });
      }


      // ======================================
      // DELETE COMMENT
      // ======================================

      post.comments.pull(
        req.params.commentId
      );

      await post.save();


      const updatedPost =
        post.toObject();


      res.status(200).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy
            ?.length || 0,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,
      });

    } catch (error) {
      console.error(
        "DELETE COMMENT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error deleting comment",
      });
    }
  }
);


// ==========================================
// EDIT POST
// PUT /api/posts/:id
//
// EDIT POST TEXT + IMAGES
// Keeps likes, comments, reposts, reports,
// notifications, videos and all other
// post data unchanged
// ==========================================

router.put(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        content,
        images,
      } = req.body;


      // ======================================
      // FIND POST
      // ======================================

      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      // ======================================
      // CHECK POST OWNER
      // ======================================

      if (
        post.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only edit your own posts",
        });
      }


      // ======================================
      // CLEAN CONTENT
      // ======================================

      const cleanContent =
        typeof content === "string"
          ? content.trim()
          : "";


      // ======================================
      // CLEAN IMAGES
      // ======================================

      let cleanImages;

      if (
        Array.isArray(images)
      ) {
        cleanImages =
          images.filter(
            (item) =>
              typeof item ===
                "string" &&
              item.trim()
          );

      } else {

        cleanImages =
          Array.isArray(
            post.images
          )
            ? [...post.images]
            : [];
      }


      // ======================================
      // MAXIMUM 5 IMAGES
      // ======================================

      if (
        cleanImages.length > 5
      ) {
        return res.status(400).json({
          message:
            "Maximum 5 images allowed",
        });
      }


      // ======================================
      // POST CANNOT BE EMPTY
      // ======================================

      const hasExistingVideo =
        Boolean(
          post.video
        ) ||
        (
          Array.isArray(
            post.videos
          ) &&
          post.videos.length > 0
        );


      if (
        !cleanContent &&
        cleanImages.length === 0 &&
        !hasExistingVideo
      ) {
        return res.status(400).json({
          message:
            "Post cannot be empty",
        });
      }


      // ======================================
      // UPDATE CONTENT
      // ======================================

      post.content =
        cleanContent;


      // ======================================
      // UPDATE MULTIPLE IMAGES
      // ======================================

      post.images =
        [...cleanImages];


      // ======================================
      // CLEAR OLD SINGLE IMAGE FIELD
      // ======================================

      post.image = "";


      await post.save();


      const updatedPost =
        post.toObject();


      res.status(200).json({
        ...updatedPost,

        likes:
          updatedPost.likedBy
            ?.length || 0,

        liked:
          updatedPost.likedBy?.some(
            (id) =>
              id.toString() ===
              req.user.id.toString()
          ) || false,

        reposts:
          updatedPost.repostedBy
            ?.length || 0,

        reposted:
          updatedPost.repostedBy?.some(
            (id) =>
              id.toString() ===
              req.user.id.toString()
          ) || false,
      });

    } catch (error) {
      console.error(
        "EDIT POST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error editing post",
      });
    }
  }
);


// ==========================================
// DELETE POST
// DELETE /api/posts/:id
// ==========================================

router.delete(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message:
            "Post not found",
        });
      }


      // ======================================
      // CHECK POST OWNER
      // ======================================

      if (
        post.user.toString() !==
        req.user.id.toString()
      ) {
        return res.status(403).json({
          message:
            "You can only delete your own posts",
        });
      }


      // ======================================
      // DELETE POST NOTIFICATIONS
      // ======================================

      await Notification.deleteMany({
        post:
          post._id,
      });


      // ======================================
      // DELETE POST
      // ======================================

      await Post.findByIdAndDelete(
        req.params.id
      );


      res.status(200).json({
        message:
          "Post deleted successfully",
      });

    } catch (error) {
      console.error(
        "DELETE POST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Error deleting post",
      });
    }
  }
);


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;