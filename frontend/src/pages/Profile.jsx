import {
  useEffect,
  useState,
} from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PostCard from "../components/PostCard";

const API =
  "http://localhost:5000/api";


function Profile({
  token,
  currentUser,
  profileId,
  setCurrentUser,
  setPage,
  openProfile,
  logout,
}) {

  // ==========================================
  // STATES
  // ==========================================

  const [data, setData] =
    useState(null);

  const [editing, setEditing] =
    useState(false);

  const [activeTab, setActiveTab] =
    useState("posts");

  const [name, setName] =
    useState("");

  const [bio, setBio] =
    useState("");

  const [
    profilePicture,
    setProfilePicture,
  ] = useState("");

  const [college, setCollege] =
    useState("");

  const [branch, setBranch] =
    useState("");

  const [year, setYear] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [interests, setInterests] =
    useState("");

  const [
    uploadingImage,
    setUploadingImage,
  ] = useState(false);


  // ==========================================
  // FOLLOWERS / FOLLOWING
  // ==========================================

  const [showList, setShowList] =
    useState(null);

  const [listUsers, setListUsers] =
    useState([]);

  const [listLoading, setListLoading] =
    useState(false);


  // ==========================================
  // CHECK OWN PROFILE
  // ==========================================

  const isOwnProfile =
    String(profileId) ===
    String(currentUser?._id);


  // ==========================================
  // LOAD PROFILE
  // ==========================================

  const loadProfile =
    async () => {

      try {

        const response =
          await fetch(
            `${API}/users/${profileId}`,
            {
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
            "Failed to load profile"
          );
        }

        setData({
          ...result,

          posts:
            Array.isArray(result.posts)
              ? result.posts
              : [],

          reposts:
            Array.isArray(result.reposts)
              ? result.reposts
              : [],
        });

        setName(
          result.user?.name || ""
        );

        setBio(
          result.user?.bio || ""
        );

        setProfilePicture(
          result.user?.profilePicture || ""
        );

        setCollege(
          result.user?.college || ""
        );

        setBranch(
          result.user?.branch || ""
        );

        setYear(
          result.user?.year || ""
        );

        setLocation(
          result.user?.location || ""
        );

        setInterests(
          result.user?.interests || ""
        );

      } catch (error) {

        console.error(
          "PROFILE ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to load profile"
        );

      }
    };


  // ==========================================
  // LOAD WHEN PROFILE CHANGES
  // ==========================================

  useEffect(() => {

    if (
      profileId &&
      token
    ) {

      loadProfile();

      setEditing(false);

      setActiveTab("posts");

      setShowList(null);

      setListUsers([]);

    }

  }, [
    profileId,
    token,
  ]);


  // ==========================================
  // SELECT PROFILE IMAGE
  // ==========================================

  const handleImageChange =
    (e) => {

      const file =
        e.target.files?.[0];

      if (!file) {
        return;
      }

      if (
        !file.type.startsWith(
          "image/"
        )
      ) {

        alert(
          "Please select an image file."
        );

        return;
      }

      if (
        file.size >
        5 * 1024 * 1024
      ) {

        alert(
          "Image size must be less than 5 MB."
        );

        return;
      }

      setUploadingImage(true);

      const reader =
        new FileReader();

      reader.onloadend =
        () => {

          setProfilePicture(
            reader.result
          );

          setUploadingImage(false);
        };

      reader.onerror =
        () => {

          alert(
            "Failed to read image."
          );

          setUploadingImage(false);
        };

      reader.readAsDataURL(
        file
      );
    };


  // ==========================================
  // REMOVE PROFILE PHOTO
  // ==========================================

  const removeProfilePicture =
    () => {

      setProfilePicture("");

    };


  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const saveProfile =
    async (event) => {

      event.preventDefault();

      try {

        const response =
          await fetch(
            `${API}/users/me`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify({
                  name,
                  bio,
                  profilePicture,
                  college,
                  branch,
                  year,
                  location,
                  interests,
                }),
            }
          );

        const user =
          await response.json();

        if (!response.ok) {

          throw new Error(
            user.message ||
            "Failed to update profile"
          );
        }

        setCurrentUser(
          user
        );

        localStorage.setItem(
          "campusUser",
          JSON.stringify(user)
        );

        setEditing(false);

        await loadProfile();

        alert(
          "Profile updated successfully!"
        );

      } catch (error) {

        console.error(
          "UPDATE PROFILE ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to update profile"
        );
      }
    };


  // ==========================================
  // FOLLOW / UNFOLLOW
  // ==========================================

  const toggleFollow =
    async () => {

      try {

        const response =
          await fetch(
            `${API}/users/${profileId}/follow`,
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

        setData(
          (old) => {

            if (!old) {
              return old;
            }

            return {
              ...old,

              isFollowing:
                result.following,

              followersCount:
                result.followersCount,
            };
          }
        );

        if (
          result.currentUser
        ) {

          setCurrentUser(
            result.currentUser
          );

          localStorage.setItem(
            "campusUser",
            JSON.stringify(
              result.currentUser
            )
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
      }
    };


  // ==========================================
  // OPEN CHAT
  // ==========================================

  const openChat =
    async () => {

      if (
        !data?.user?._id
      ) {
        return;
      }

      try {

        const response =
          await fetch(
            `${API}/chats/${data.user._id}`,
            {
              method: "POST",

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
            "Failed to open chat"
          );
        }

        localStorage.setItem(
          "selectedConversation",
          JSON.stringify(
            result.conversation
          )
        );

        setPage("chat");

      } catch (error) {

        console.error(
          "OPEN CHAT ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to open chat"
        );
      }
    };


  // ==========================================
  // LOAD FOLLOWERS / FOLLOWING
  // ==========================================

  const loadUserList =
    async (type) => {

      try {

        setShowList(type);

        setListLoading(true);

        setListUsers([]);

        const response =
          await fetch(
            `${API}/users/${profileId}/${type}`,
            {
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
            `Failed to load ${type}`
          );
        }

        setListUsers(
          Array.isArray(result)
            ? result
            : []
        );

      } catch (error) {

        console.error(
          "USER LIST ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to load users"
        );

        setShowList(null);

      } finally {

        setListLoading(false);
      }
    };


  // ==========================================
  // CLOSE FOLLOW LIST
  // ==========================================

  const closeUserList =
    () => {

      setShowList(null);

      setListUsers([]);
    };


  // ==========================================
  // OPEN PROFILE FROM LIST
  // ==========================================

  const openUserFromList =
    (userId) => {

      closeUserList();

      openProfile(userId);
    };


  // ==========================================
  // UPDATE POST
  // Updates original posts AND reposts
  // ==========================================

  const updatePost =
    (updatedPost) => {

      setData(
        (old) => {

          if (!old) {
            return old;
          }

          return {
            ...old,

            posts:
              (old.posts || []).map(
                (post) =>
                  String(post._id) ===
                  String(updatedPost._id)
                    ? updatedPost
                    : post
              ),

            reposts:
              (old.reposts || []).map(
                (post) =>
                  String(post._id) ===
                  String(updatedPost._id)
                    ? updatedPost
                    : post
              ),
          };
        }
      );
    };


  // ==========================================
  // DELETE POST
  // Removes deleted post from both lists
  // ==========================================

  const deletePost =
    (postId) => {

      setData(
        (old) => {

          if (!old) {
            return old;
          }

          const wasOriginalPost =
            (old.posts || []).some(
              (post) =>
                String(post._id) ===
                String(postId)
            );

          return {
            ...old,

            posts:
              (old.posts || []).filter(
                (post) =>
                  String(post._id) !==
                  String(postId)
              ),

            reposts:
              (old.reposts || []).filter(
                (post) =>
                  String(post._id) !==
                  String(postId)
              ),

            postsCount:
              wasOriginalPost
                ? Math.max(
                    0,
                    (old.postsCount || 0) - 1
                  )
                : old.postsCount,

            repostsCount:
              Math.max(
                0,
                (old.reposts || []).some(
                  (post) =>
                    String(post._id) ===
                    String(postId)
                )
                  ? (old.repostsCount || 0) - 1
                  : old.repostsCount || 0
              ),
          };
        }
      );
    };


  // ==========================================
  // DELETE ACCOUNT
  // ==========================================

  const deleteAccount =
    async () => {

      const confirmed =
        window.confirm(
          "Are you sure you want to delete your account permanently?"
        );

      if (!confirmed) {
        return;
      }

      try {

        const response =
          await fetch(
            `${API}/users/me`,
            {
              method: "DELETE",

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
            "Failed to delete account"
          );
        }

        alert(
          "Account deleted successfully"
        );

        logout();

      } catch (error) {

        console.error(
          "DELETE ACCOUNT ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to delete account"
        );
      }
    };


  // ==========================================
  // NORMALIZE POST
  // ==========================================

  const preparePost =
    (post) => ({
      ...post,

      likes:
        post.likedBy?.length || 0,

      liked:
        post.likedBy?.some(
          (id) =>
            String(
              typeof id === "object"
                ? id._id
                : id
            ) ===
            String(currentUser?._id)
        ),
    });


  // ==========================================
  // CURRENT TAB POSTS
  // ==========================================

  const activePosts =
    activeTab === "posts"
      ? data?.posts || []
      : data?.reposts || [];


  // ==========================================
  // LOADING
  // ==========================================

  if (!data) {

    return (
      <p className="center-text">
        Loading profile...
      </p>
    );
  }


  // ==========================================
  // UI
  // ==========================================

  return (
    <>

      <Navbar
        currentUser={currentUser}
        setPage={setPage}
        openProfile={openProfile}
      />


      <main className="main-layout">

        <Sidebar
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />


        <section className="profile-page">

          {/* PROFILE HEADER */}

          <div className="profile-header">

            <div className="profile-avatar">

              {data.user?.profilePicture ? (

                <img
                  src={
                    data.user.profilePicture
                  }
                  alt="Profile"
                />

              ) : (

                data.user?.name
                  ?.charAt(0)
                  ?.toUpperCase()

              )}

            </div>


            <div className="profile-info">

              <h2>
                {data.user?.name}
              </h2>

              <p>
                @{data.user?.username}
              </p>


              {/* STATS */}

              <div className="profile-stats">

                <div className="profile-stat">

                  <strong>
                    {data.postsCount || 0}
                  </strong>

                  <span>
                    Posts
                  </span>

                </div>


                <div
                  className="
                    profile-stat
                    clickable-stat
                  "
                  onClick={() =>
                    loadUserList(
                      "followers"
                    )
                  }
                >

                  <strong>
                    {data.followersCount || 0}
                  </strong>

                  <span>
                    Followers
                  </span>

                </div>


                <div
                  className="
                    profile-stat
                    clickable-stat
                  "
                  onClick={() =>
                    loadUserList(
                      "following"
                    )
                  }
                >

                  <strong>
                    {data.followingCount || 0}
                  </strong>

                  <span>
                    Following
                  </span>

                </div>

              </div>


              {data.user?.bio && (

                <p className="bio">
                  {data.user.bio}
                </p>

              )}


              {/* PROFILE DETAILS */}

              <div className="profile-details">

                {data.user?.college && (

                  <p>
                    🎓 {data.user.college}
                  </p>

                )}

                {data.user?.branch && (

                  <p>
                    📚 {data.user.branch}
                  </p>

                )}

                {data.user?.year && (

                  <p>
                    🗓️ {data.user.year}
                  </p>

                )}

                {data.user?.location && (

                  <p>
                    📍 {data.user.location}
                  </p>

                )}

                {data.user?.interests && (

                  <p>
                    ⭐ {data.user.interests}
                  </p>

                )}

              </div>


              {/* PROFILE ACTIONS */}

              {isOwnProfile ? (

                <button
                  type="button"
                  onClick={() =>
                    setEditing(
                      !editing
                    )
                  }
                >
                  {editing
                    ? "Cancel"
                    : "Edit Profile"}
                </button>

              ) : (

                <div className="profile-actions">

                  <button
                    type="button"
                    onClick={
                      toggleFollow
                    }
                  >
                    {data.isFollowing
                      ? "Unfollow"
                      : "Follow"}
                  </button>


                  <button
                    type="button"
                    onClick={
                      openChat
                    }
                  >
                    Message
                  </button>

                </div>

              )}

            </div>

          </div>


          {/* =====================================
              FOLLOWERS / FOLLOWING MODAL
              NEW UNIQUE CLASS NAMES
          ====================================== */}

          {showList && (

            <div
              className="simple-follow-overlay"
              onClick={
                closeUserList
              }
            >

              <div
                className="simple-follow-modal"
                onClick={(e) =>
                  e.stopPropagation()
                }
              >

                {/* HEADER */}

                <div className="simple-follow-header">

                  <h3>
                    {showList ===
                    "followers"
                      ? "Followers"
                      : "Following"}
                  </h3>

                  <button
                    type="button"
                    className="simple-follow-close"
                    onClick={
                      closeUserList
                    }
                    aria-label="Close"
                  >
                    ✕
                  </button>

                </div>


                {/* USER LIST */}

                <div className="simple-follow-list">

                  {listLoading && (

                    <p className="simple-follow-empty">
                      Loading...
                    </p>

                  )}


                  {!listLoading &&
                    listUsers.length ===
                      0 && (

                      <p className="simple-follow-empty">
                        No users found.
                      </p>

                    )}


                  {!listLoading &&
                    listUsers.map(
                      (user) => (

                        <button
                          key={user._id}
                          type="button"
                          className="simple-follow-row"
                          onClick={() =>
                            openUserFromList(
                              user._id
                            )
                          }
                        >

                          {/* AVATAR */}

                          <div className="simple-follow-avatar">

                            {user.profilePicture ? (

                              <img
                                src={
                                  user.profilePicture
                                }
                                alt={
                                  user.name ||
                                  "Profile"
                                }
                              />

                            ) : (

                              <span>
                                {user.name
                                  ?.charAt(0)
                                  ?.toUpperCase() ||
                                  "U"}
                              </span>

                            )}

                          </div>


                          {/* USER DETAILS */}

                          <div className="simple-follow-details">

                            <strong>
                              {user.name}
                            </strong>

                            <span>
                              @{user.username}
                            </span>

                          </div>

                        </button>

                      )
                    )}

                </div>

              </div>

            </div>

          )}


          {/* EDIT PROFILE */}

          {editing && (

            <form
              className="edit-profile"
              onSubmit={
                saveProfile
              }
            >

              <div className="profile-image-edit">

                {profilePicture ? (

                  <img
                    src={
                      profilePicture
                    }
                    alt="Profile preview"
                    className="
                      profile-preview
                    "
                  />

                ) : (

                  <div
                    className="
                      profile-preview
                    "
                  >
                    {name
                      ?.charAt(0)
                      ?.toUpperCase()}
                  </div>

                )}


                <input
                  type="file"
                  accept="image/*"
                  onChange={
                    handleImageChange
                  }
                />

              </div>


              {uploadingImage && (

                <p className="image-status">
                  Processing image...
                </p>

              )}


              {profilePicture && (

                <button
                  type="button"
                  className="remove-photo"
                  onClick={
                    removeProfilePicture
                  }
                >
                  Remove Photo
                </button>

              )}


              <input
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="Name"
                required
              />


              <textarea
                value={bio}
                onChange={(e) =>
                  setBio(
                    e.target.value
                  )
                }
                placeholder="
                  Write something about yourself
                "
                maxLength="300"
              />


              <input
                value={college}
                onChange={(e) =>
                  setCollege(
                    e.target.value
                  )
                }
                placeholder="College name"
              />


              <input
                value={branch}
                onChange={(e) =>
                  setBranch(
                    e.target.value
                  )
                }
                placeholder="
                  Branch / Department
                "
              />


              <input
                value={year}
                onChange={(e) =>
                  setYear(
                    e.target.value
                  )
                }
                placeholder="Year"
              />


              <input
                value={location}
                onChange={(e) =>
                  setLocation(
                    e.target.value
                  )
                }
                placeholder="Location"
              />


              <input
                value={interests}
                onChange={(e) =>
                  setInterests(
                    e.target.value
                  )
                }
                placeholder="Interests"
              />


              <button
                type="submit"
                className="save-profile"
                disabled={
                  uploadingImage
                }
              >
                Save Changes
              </button>


              <button
                type="button"
                className="delete-account"
                onClick={
                  deleteAccount
                }
              >
                Delete Account
              </button>

            </form>

          )}


          {/* POSTS / REPOSTS TABS */}

          <div className="profile-post-tabs">

            <button
              type="button"
              className={
                activeTab === "posts"
                  ? "profile-post-tab active"
                  : "profile-post-tab"
              }
              onClick={() =>
                setActiveTab("posts")
              }
            >
              Posts
              {" "}
              (
              {data.postsCount || 0}
              )
            </button>


            <button
              type="button"
              className={
                activeTab === "reposts"
                  ? "profile-post-tab active"
                  : "profile-post-tab"
              }
              onClick={() =>
                setActiveTab("reposts")
              }
            >
              🔁 Reposts
              {" "}
              (
              {data.repostsCount || 0}
              )
            </button>

          </div>


          {/* TAB TITLE */}

          <h3 className="posts-title">

            {activeTab === "posts"
              ? "Posts"
              : "Reposts"}

          </h3>


          {/* EMPTY STATE */}

          {activePosts.length ===
            0 && (

            <p className="empty-state">

              {activeTab === "posts"
                ? "No posts yet."
                : "No reposts yet."}

            </p>

          )}


          {/* POSTS / REPOSTS */}

          {activePosts.map(
            (post) => (

              <div
                key={post._id}
                className="profile-post-wrapper"
              >

                {activeTab ===
                  "reposts" && (

                  <div className="reposted-label">
                    🔁 Reposted by
                    {" "}
                    {data.user?.name}
                  </div>

                )}


                <PostCard
                  post={
                    preparePost(post)
                  }

                  token={token}

                  currentUser={
                    currentUser
                  }

                  onPostUpdate={
                    updatePost
                  }

                  onPostDelete={
                    deletePost
                  }

                  openProfile={
                    openProfile
                  }
                />

              </div>

            )
          )}

        </section>

      </main>

    </>
  );
}


export default Profile;