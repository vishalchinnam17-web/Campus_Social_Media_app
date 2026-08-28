const express = require("express");

const router = express.Router();

const User = require("../models/user");
const Post = require("../models/post");

const authMiddleware = require(
  "../middleware/authMiddleware"
);


// ==========================================
// FORMAT USER FOR EXPLORE / SEARCH
// ==========================================

const formatUser = (
  user,
  currentUserId
) => {
  const userObject =
    user.toObject();

  const followers =
    userObject.followers || [];

  const following =
    userObject.following || [];

  const isFollowing =
    followers.some(
      (followerId) =>
        followerId
          .toString() ===
        currentUserId.toString()
    );

  return {
    ...userObject,

    followersCount:
      followers.length,

    followingCount:
      following.length,

    isFollowing,
  };
};


// ==========================================
// GET CURRENT LOGGED-IN USER
// GET /api/users/me
// ==========================================

router.get(
  "/me",
  authMiddleware,
  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.user.id
        ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json(user);

    } catch (error) {
      console.error(
        "GET CURRENT USER ERROR:",
        error
      );

      res.status(500).json({
        message: "Failed to get user",
      });
    }
  }
);


// ==========================================
// UPDATE CURRENT USER PROFILE
// PUT /api/users/me
// ==========================================

router.put(
  "/me",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        name,
        bio,
        profilePicture,
        college,
        branch,
        year,
        location,
        interests,
      } = req.body;

      const updateData = {};

      if (name !== undefined) {
        updateData.name =
          name.trim();
      }

      if (bio !== undefined) {
        updateData.bio = bio;
      }

      if (profilePicture !== undefined) {
        updateData.profilePicture =
          profilePicture;
      }

      if (college !== undefined) {
        updateData.college =
          college;
      }

      if (branch !== undefined) {
        updateData.branch =
          branch;
      }

      if (year !== undefined) {
        updateData.year =
          year;
      }

      if (location !== undefined) {
        updateData.location =
          location;
      }

      if (interests !== undefined) {
        updateData.interests =
          interests;
      }

      const user =
        await User.findByIdAndUpdate(
          req.user.id,
          updateData,
          {
            new: true,
            runValidators: true,
          }
        ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json(user);

    } catch (error) {
      console.error(
        "UPDATE PROFILE ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to update profile",
      });
    }
  }
);


// ==========================================
// GET SAVED POSTS
// GET /api/users/me/saved
// ==========================================

router.get(
  "/me/saved",
  authMiddleware,
  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.user.id
        ).populate({
          path: "savedPosts",
          options: {
            sort: {
              createdAt: -1,
            },
          },
        });

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json(
        user.savedPosts || []
      );

    } catch (error) {
      console.error(
        "GET SAVED POSTS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to get saved posts",
      });
    }
  }
);


// ==========================================
// SAVE / UNSAVE POST
// PUT /api/users/posts/:id/save
// ==========================================

router.put(
  "/posts/:id/save",
  authMiddleware,
  async (req, res) => {
    try {
      const post =
        await Post.findById(
          req.params.id
        );

      if (!post) {
        return res.status(404).json({
          message: "Post not found",
        });
      }

      const user =
        await User.findById(
          req.user.id
        );

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const alreadySaved =
        user.savedPosts.some(
          (postId) =>
            postId.toString() ===
            post._id.toString()
        );

      if (alreadySaved) {

        user.savedPosts =
          user.savedPosts.filter(
            (postId) =>
              postId.toString() !==
              post._id.toString()
          );

        await user.save();

        return res.json({
          saved: false,
          message:
            "Post removed from saved",
        });
      }

      user.savedPosts.push(
        post._id
      );

      await user.save();

      res.json({
        saved: true,
        message: "Post saved",
      });

    } catch (error) {
      console.error(
        "SAVE POST ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to save post",
      });
    }
  }
);


// ==========================================
// DELETE CURRENT USER ACCOUNT
// DELETE /api/users/me
// ==========================================

router.delete(
  "/me",
  authMiddleware,
  async (req, res) => {
    try {
      const userId =
        req.user.id;

      const userPosts =
        await Post.find({
          user: userId,
        }).distinct("_id");

      await Post.deleteMany({
        user: userId,
      });

      await User.updateMany(
        {},
        {
          $pull: {
            savedPosts: {
              $in: userPosts,
            },
            followers: userId,
            following: userId,
          },
        }
      );

      const deletedUser =
        await User.findByIdAndDelete(
          userId
        );

      if (!deletedUser) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json({
        message:
          "Account deleted successfully",
      });

    } catch (error) {
      console.error(
        "DELETE ACCOUNT ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to delete account",
      });
    }
  }
);


// ==========================================
// FOLLOW / UNFOLLOW USER
// PUT /api/users/:id/follow
// ==========================================

router.put(
  "/:id/follow",
  authMiddleware,
  async (req, res) => {
    try {
      const targetUserId =
        req.params.id;

      const currentUserId =
        req.user.id;

      if (
        targetUserId ===
        currentUserId.toString()
      ) {
        return res.status(400).json({
          message:
            "You cannot follow yourself",
        });
      }

      const targetUser =
        await User.findById(
          targetUserId
        );

      const currentUser =
        await User.findById(
          currentUserId
        );

      if (
        !targetUser ||
        !currentUser
      ) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const alreadyFollowing =
        targetUser.followers.some(
          (followerId) =>
            followerId.toString() ===
            currentUserId.toString()
        );


      // ==========================================
      // UNFOLLOW
      // ==========================================

      if (alreadyFollowing) {

        await User.findByIdAndUpdate(
          targetUserId,
          {
            $pull: {
              followers:
                currentUserId,
            },
          }
        );

        await User.findByIdAndUpdate(
          currentUserId,
          {
            $pull: {
              following:
                targetUserId,
            },
          }
        );

        const updatedTarget =
          await User.findById(
            targetUserId
          );

        const updatedCurrentUser =
          await User.findById(
            currentUserId
          ).select("-password");

        return res.json({
          following: false,

          followersCount:
            updatedTarget
              .followers.length,

          followingCount:
            updatedTarget
              .following.length,

          currentUser:
            updatedCurrentUser,
        });
      }


      // ==========================================
      // FOLLOW
      // ==========================================

      await User.findByIdAndUpdate(
        targetUserId,
        {
          $addToSet: {
            followers:
              currentUserId,
          },
        }
      );

      await User.findByIdAndUpdate(
        currentUserId,
        {
          $addToSet: {
            following:
              targetUserId,
          },
        }
      );

      const updatedTarget =
        await User.findById(
          targetUserId
        );

      const updatedCurrentUser =
        await User.findById(
          currentUserId
        ).select("-password");

      res.json({
        following: true,

        followersCount:
          updatedTarget
            .followers.length,

        followingCount:
          updatedTarget
            .following.length,

        currentUser:
          updatedCurrentUser,
      });

    } catch (error) {
      console.error(
        "FOLLOW ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to follow user",
      });
    }
  }
);


// ==========================================
// GET USER FOLLOWERS
// GET /api/users/:id/followers
// ==========================================

router.get(
  "/:id/followers",
  authMiddleware,
  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.params.id
        )
          .populate(
            "followers",
            "name username profilePicture"
          )
          .select(
            "followers"
          );

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json(
        user.followers || []
      );

    } catch (error) {
      console.error(
        "GET FOLLOWERS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to get followers",
      });
    }
  }
);


// ==========================================
// GET USER FOLLOWING
// GET /api/users/:id/following
// ==========================================

router.get(
  "/:id/following",
  authMiddleware,
  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.params.id
        )
          .populate(
            "following",
            "name username profilePicture"
          )
          .select(
            "following"
          );

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json(
        user.following || []
      );

    } catch (error) {
      console.error(
        "GET FOLLOWING ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to get following",
      });
    }
  }
);


// ==========================================
// SEARCH USERS
// GET /api/users/search/:query
// ==========================================

router.get(
  "/search/:query",
  authMiddleware,
  async (req, res) => {
    try {
      const query =
        req.params.query;

      const users =
        await User.find({
          _id: {
            $ne: req.user.id,
          },

          $or: [
            {
              name: {
                $regex: query,
                $options: "i",
              },
            },
            {
              username: {
                $regex: query,
                $options: "i",
              },
            },
          ],
        }).select("-password");


      const formattedUsers =
        users.map(
          (user) =>
            formatUser(
              user,
              req.user.id
            )
        );

      res.json(
        formattedUsers
      );

    } catch (error) {
      console.error(
        "SEARCH USER ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to search users",
      });
    }
  }
);


// ==========================================
// GET ALL USERS
// GET /api/users
// ==========================================

router.get(
  "/",
  authMiddleware,
  async (req, res) => {
    try {
      const users =
        await User.find({
          _id: {
            $ne: req.user.id,
          },
        }).select("-password");


      const formattedUsers =
        users.map(
          (user) =>
            formatUser(
              user,
              req.user.id
            )
        );

      res.json(
        formattedUsers
      );

    } catch (error) {
      console.error(
        "GET USERS ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to get users",
      });
    }
  }
);


// ==========================================
// GET USER PROFILE BY ID
// GET /api/users/:id
// KEEP THIS LAST
// ==========================================

router.get(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.params.id
        ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }


      // ======================================
      // ORIGINAL POSTS
      // ======================================

      const posts =
        await Post.find({
          user: user._id,
        }).sort({
          createdAt: -1,
        });


      // ======================================
      // REPOSTED POSTS
      // Finds posts where this user is present
      // inside the repostedBy array
      // ======================================

      const reposts =
        await Post.find({
          repostedBy: user._id,
        }).sort({
          createdAt: -1,
        });


      // ======================================
      // FOLLOW STATUS
      // ======================================

      const isFollowing =
        user.followers.some(
          (followerId) =>
            followerId.toString() ===
            req.user.id.toString()
        );


      // ======================================
      // PROFILE RESPONSE
      // ======================================

      res.json({
        user,

        // Original posts
        posts,

        // Reposted posts
        reposts,

        postsCount:
          posts.length,

        repostsCount:
          reposts.length,

        followersCount:
          user.followers.length,

        followingCount:
          user.following.length,

        isFollowing,
      });

    } catch (error) {
      console.error(
        "GET USER PROFILE ERROR:",
        error
      );

      res.status(500).json({
        message:
          "Failed to load user profile",
      });
    }
  }
);


module.exports = router;