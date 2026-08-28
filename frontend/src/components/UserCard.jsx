import {
  useState,
} from "react";

const API =
  "http://localhost:5000/api";

function UserCard({
  user,
  openProfile,
  token,
  currentUser,
}) {
  const [
    isFollowing,
    setIsFollowing,
  ] = useState(
    user?.isFollowing || false
  );

  const [
    followersCount,
    setFollowersCount,
  ] = useState(
    user?.followersCount || 0
  );

  const [
    loading,
    setLoading,
  ] = useState(false);


  if (!user) {
    return null;
  }


  // ==========================================
  // GET PROFILE IMAGE
  // ==========================================

  const profileImage =
    user.profilePicture ||
    user.avatar ||
    "";


  // ==========================================
  // OPEN PROFILE
  // ==========================================

  const handleOpenProfile =
    () => {
      if (user._id) {
        openProfile(
          user._id
        );
      }
    };


  // ==========================================
  // FOLLOW / UNFOLLOW
  // ==========================================

  const toggleFollow =
    async (e) => {
      e.stopPropagation();

      if (
        !token ||
        !user._id
      ) {
        return;
      }

      setLoading(true);

      try {
        const response =
          await fetch(
            `${API}/users/${user._id}/follow`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const result =
          await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
            "Failed to update follow"
          );
        }

        setIsFollowing(
          result.following
        );


        // ==========================================
        // UPDATE FOLLOWER COUNT
        // ==========================================

        if (
          typeof result.followersCount ===
          "number"
        ) {
          setFollowersCount(
            result.followersCount
          );

        } else {

          setFollowersCount(
            (oldCount) => {

              if (
                result.following
              ) {
                return oldCount + 1;
              }

              return Math.max(
                0,
                oldCount - 1
              );

            }
          );
        }

      } catch (error) {
        console.error(
          "FOLLOW ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to update follow"
        );

      } finally {
        setLoading(false);
      }
    };


  // ==========================================
  // CHECK OWN PROFILE
  // ==========================================

  const isOwnProfile =
    currentUser?._id ===
    user._id;


  return (
    <div className="user-card">

      {/* AVATAR */}

      <div
        className="
          user-card-avatar
          clickable
        "
        onClick={
          handleOpenProfile
        }
      >
        {profileImage ? (

          <img
            src={profileImage}
            alt={
              user.name ||
              "User"
            }
          />

        ) : (

          <span>
            {user.name
              ? user.name
                  .charAt(0)
                  .toUpperCase()
              : "U"}
          </span>

        )}
      </div>


      {/* USER INFORMATION */}

      <div
        className="
          user-card-info
          clickable
        "
        onClick={
          handleOpenProfile
        }
      >

        <h3>
          {user.name ||
            "Unknown User"}
        </h3>


        <p>
          @
          {user.username ||
            "unknown"}
        </p>


        {user.bio && (

          <p
            className="
              user-card-bio
            "
          >
            {user.bio}
          </p>

        )}


        {followersCount > 0 && (

          <small
            className="
              user-followers-count
            "
          >

            {followersCount}
            {" "}
            follower
            {followersCount !== 1
              ? "s"
              : ""}

          </small>

        )}

      </div>


      {/* ACTIONS */}

      <div
        className="
          user-card-actions
        "
      >

        {!isOwnProfile && (

          <button
            type="button"
            className={
              isFollowing
                ? "follow-button following"
                : "follow-button"
            }
            onClick={
              toggleFollow
            }
            disabled={
              loading
            }
          >

            {loading
              ? "Loading..."
              : isFollowing
                ? "Following"
                : "Follow"}

          </button>

        )}


        <button
          type="button"
          className="
            view-profile-button
          "
          onClick={
            handleOpenProfile
          }
        >
          View Profile
        </button>

      </div>

    </div>
  );
}

export default UserCard;