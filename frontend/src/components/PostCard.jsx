import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FaBookmark,
  FaHeart,
  FaRegBookmark,
  FaRegComment,
  FaRegHeart,
  FaTrash,
  FaEdit,
  FaCheck,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaShare,
  FaPlus,
  FaImage,
  FaRetweet,
  FaFlag,
} from "react-icons/fa";

import Comments from "./Comments";

const API =
  "http://localhost:5000/api";

function PostCard({
  post,
  token,
  currentUser,
  onPostUpdate,
  onPostDelete,
  openProfile,
}) {
  const [
    showComments,
    setShowComments,
  ] = useState(false);

  const [
    saved,
    setSaved,
  ] = useState(false);

  const [
    currentImage,
    setCurrentImage,
  ] = useState(0);

  const [
    showImageViewer,
    setShowImageViewer,
  ] = useState(false);


  // ==========================================
  // REPOST / REPORT STATES
  // ==========================================

  const [
    reposting,
    setReposting,
  ] = useState(false);

  const [
    showReportBox,
    setShowReportBox,
  ] = useState(false);

  const [
    reportReason,
    setReportReason,
  ] = useState("");

  const [
    customReportReason,
    setCustomReportReason,
  ] = useState("");

  const [
    reporting,
    setReporting,
  ] = useState(false);


  // ==========================================
  // EDIT POST STATES
  // ==========================================

  const [
    editingPost,
    setEditingPost,
  ] = useState(false);

  const [
    editContent,
    setEditContent,
  ] = useState(
    post.content || ""
  );

  const [
    editImages,
    setEditImages,
  ] = useState([]);

  const [
    savingEdit,
    setSavingEdit,
  ] = useState(false);

  const editImageInputRef =
    useRef(null);


  // ==========================================
  // GET POST OWNER ID
  // ==========================================

  const userId =
    typeof post.user === "object"
      ? post.user?._id
      : post.user;


  // ==========================================
  // CURRENT USER REPOST STATUS
  // ==========================================

  const currentUserId =
    currentUser?._id;

  const reposted =
    post.reposted === true ||
    post.repostedBy?.some(
      (id) =>
        String(
          typeof id === "object"
            ? id?._id
            : id
        ) ===
        String(currentUserId)
    );


  // ==========================================
  // GET ALL POST IMAGES
  // ==========================================

  const postImages =
    Array.isArray(post.images) &&
    post.images.length > 0
      ? post.images
      : post.image
        ? [post.image]
        : [];


  // ==========================================
  // GET ALL POST VIDEOS
  // ==========================================

  const postVideos =
    Array.isArray(post.videos) &&
    post.videos.length > 0
      ? post.videos
      : post.video
        ? [post.video]
        : [];


  // ==========================================
  // RESET IMAGE WHEN POST CHANGES
  // ==========================================

  useEffect(() => {
    setCurrentImage(0);

    setShowImageViewer(false);
  }, [
    post._id,
  ]);


  // ==========================================
  // UPDATE EDIT CONTENT
  // ==========================================

  useEffect(() => {
    setEditContent(
      post.content || ""
    );
  }, [
    post.content,
  ]);


  // ==========================================
  // KEYBOARD IMAGE NAVIGATION
  // ==========================================

  useEffect(() => {
    const handleKeyDown =
      (event) => {
        if (
          event.key === "Escape"
        ) {
          setShowImageViewer(false);
        }

        if (
          showImageViewer &&
          postImages.length > 1 &&
          event.key === "ArrowRight"
        ) {
          setCurrentImage(
            (oldIndex) =>
              oldIndex ===
              postImages.length - 1
                ? 0
                : oldIndex + 1
          );
        }

        if (
          showImageViewer &&
          postImages.length > 1 &&
          event.key === "ArrowLeft"
        ) {
          setCurrentImage(
            (oldIndex) =>
              oldIndex === 0
                ? postImages.length - 1
                : oldIndex - 1
          );
        }
      };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };

  }, [
    showImageViewer,
    postImages.length,
  ]);


  // ==========================================
  // LOAD SAVED STATUS
  // ==========================================

  useEffect(() => {
    const loadSaved =
      async () => {
        try {
          const response =
            await fetch(
              `${API}/users/me/saved`,
              {
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },
              }
            );

          const data =
            await response.json();

          if (
            response.ok &&
            Array.isArray(data)
          ) {
            setSaved(
              data.some(
                (item) =>
                  String(item._id) ===
                  String(post._id)
              )
            );
          }

        } catch {
          setSaved(false);
        }
      };

    if (token) {
      loadSaved();
    }

  }, [
    token,
    post._id,
  ]);


  // ==========================================
  // LIKE / UNLIKE
  // ==========================================

  const toggleLike =
    async () => {
      try {
        const response =
          await fetch(
            `${API}/posts/${post._id}/like`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to like post"
          );
        }

        onPostUpdate(data);

      } catch (error) {
        alert(
          error.message ||
          "Unable to like post"
        );
      }
    };


  // ==========================================
  // SAVE / UNSAVE
  // ==========================================

  const toggleSave =
    async () => {
      try {
        const response =
          await fetch(
            `${API}/users/posts/${post._id}/save`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to save post"
          );
        }

        setSaved(
          Boolean(data.saved)
        );

      } catch (error) {
        alert(
          error.message ||
          "Unable to save post"
        );
      }
    };


  // ==========================================
  // DELETE POST
  // ==========================================

  const deletePost =
    async () => {
      const confirmed =
        window.confirm(
          "Delete this post?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `${API}/posts/${post._id}`,
            {
              method: "DELETE",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to delete post"
          );
        }

        onPostDelete(
          post._id
        );

      } catch (error) {
        alert(
          error.message ||
          "Unable to delete post"
        );
      }
    };


  // ==========================================
  // REPOST / UNDO REPOST
  // ==========================================

  const toggleRepost =
    async () => {
      if (reposting) {
        return;
      }

      try {
        setReposting(true);

        const response =
          await fetch(
            `${API}/posts/${post._id}/repost`,
            {
              method:
                reposted
                  ? "DELETE"
                  : "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to update repost"
          );
        }

        onPostUpdate(data);

      } catch (error) {
        alert(
          error.message ||
          "Unable to update repost"
        );

      } finally {
        setReposting(false);
      }
    };


  // ==========================================
  // SHARE POST
  // ==========================================

  const sharePost =
    async () => {
      const postUrl =
        `${window.location.origin}/?post=${post._id}`;

      try {
        if (navigator.share) {
          await navigator.share({
            title:
              `${post.name}'s post`,
            text:
              post.content ||
              "Check out this post!",
            url:
              postUrl,
          });

        } else {
          await navigator.clipboard.writeText(
            postUrl
          );

          alert(
            "Post link copied!"
          );
        }

      } catch (error) {
        if (
          error.name !==
          "AbortError"
        ) {
          try {
            await navigator.clipboard.writeText(
              postUrl
            );

            alert(
              "Post link copied!"
            );

          } catch {
            alert(
              "Unable to share post"
            );
          }
        }
      }
    };


  // ==========================================
  // OPEN REPORT BOX
  // ==========================================

  const openReportBox =
    () => {
      setReportReason("");
      setCustomReportReason("");
      setShowReportBox(true);
    };


  // ==========================================
  // CLOSE REPORT BOX
  // ==========================================

  const closeReportBox =
    () => {
      if (reporting) {
        return;
      }

      setReportReason("");
      setCustomReportReason("");
      setShowReportBox(false);
    };


  // ==========================================
  // REPORT POST
  // ==========================================

  const reportPost =
    async () => {
      const finalReason =
        reportReason === "Other"
          ? customReportReason.trim()
          : reportReason.trim();

      if (!finalReason) {
        alert(
          reportReason === "Other"
            ? "Please enter your report reason."
            : "Please select a reason."
        );

        return;
      }

      try {
        setReporting(true);

        const response =
          await fetch(
            `${API}/posts/${post._id}/report`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                reason:
                  finalReason,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to report post"
          );
        }

        alert(
          "Post reported successfully."
        );

        setReportReason("");
        setCustomReportReason("");
        setShowReportBox(false);

      } catch (error) {
        alert(
          error.message ||
          "Unable to report post"
        );

      } finally {
        setReporting(false);
      }
    };


  // ==========================================
  // START EDIT
  // ==========================================

  const startEditPost =
    () => {
      setEditContent(
        post.content || ""
      );

      setEditImages(
        [...postImages]
      );

      setEditingPost(true);
    };


  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const cancelEditPost =
    () => {
      setEditContent(
        post.content || ""
      );

      setEditImages([]);

      setEditingPost(false);

      if (
        editImageInputRef.current
      ) {
        editImageInputRef.current.value =
          "";
      }
    };


  // ==========================================
  // FILE TO BASE64
  // ==========================================

  const fileToBase64 =
    (file) =>
      new Promise(
        (resolve, reject) => {
          const reader =
            new FileReader();

          reader.onload =
            () =>
              resolve(
                reader.result
              );

          reader.onerror =
            reject;

          reader.readAsDataURL(
            file
          );
        }
      );


  // ==========================================
  // ADD EDIT IMAGES
  // ==========================================

  const handleEditImageChange =
    async (event) => {
      const selectedFiles =
        Array.from(
          event.target.files || []
        );

      if (
        selectedFiles.length === 0
      ) {
        return;
      }

      if (
        editImages.length +
          selectedFiles.length >
        5
      ) {
        alert(
          "You can have a maximum of 5 images."
        );

        event.target.value =
          "";

        return;
      }

      try {
        const newImages = [];

        for (
          const file of selectedFiles
        ) {
          if (
            !file.type.startsWith(
              "image/"
            )
          ) {
            alert(
              `${file.name} is not an image.`
            );

            continue;
          }

          if (
            file.size >
            5 * 1024 * 1024
          ) {
            alert(
              `${file.name} must be smaller than 5 MB.`
            );

            continue;
          }

          const base64 =
            await fileToBase64(
              file
            );

          newImages.push(
            base64
          );
        }

        setEditImages(
          (oldImages) => [
            ...oldImages,
            ...newImages,
          ]
        );

      } catch {
        alert(
          "Unable to process image."
        );
      }

      event.target.value =
        "";
    };


  // ==========================================
  // REMOVE EDIT IMAGE
  // ==========================================

  const removeEditImage =
    (index) => {
      setEditImages(
        (oldImages) =>
          oldImages.filter(
            (_, imageIndex) =>
              imageIndex !== index
          )
      );
    };


  // ==========================================
  // SAVE EDIT
  // ==========================================

  const saveEditPost =
    async () => {
      try {
        setSavingEdit(true);

        const response =
          await fetch(
            `${API}/posts/${post._id}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                content:
                  editContent,

                images:
                  editImages,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to update post"
          );
        }

        onPostUpdate(data);

        setEditingPost(false);

      } catch (error) {
        alert(
          error.message ||
          "Unable to update post"
        );

      } finally {
        setSavingEdit(false);
      }
    };


  // ==========================================
  // NEXT IMAGE
  // ==========================================

  const nextImage =
    () => {
      if (
        postImages.length <= 1
      ) {
        return;
      }

      setCurrentImage(
        (oldIndex) =>
          oldIndex ===
          postImages.length - 1
            ? 0
            : oldIndex + 1
      );
    };


  // ==========================================
  // PREVIOUS IMAGE
  // ==========================================

  const previousImage =
    () => {
      if (
        postImages.length <= 1
      ) {
        return;
      }

      setCurrentImage(
        (oldIndex) =>
          oldIndex === 0
            ? postImages.length - 1
            : oldIndex - 1
      );
    };


  // ==========================================
  // FORMAT POST TIME
  // ==========================================

  const formatPostTime =
    () => {
      if (!post.createdAt) {
        return "";
      }

      const created =
        new Date(
          post.createdAt
        );

      const difference =
        Math.floor(
          (Date.now() -
            created.getTime()) /
            1000
        );

      if (difference < 60) {
        return "Just now";
      }

      if (difference < 3600) {
        return `${Math.floor(
          difference / 60
        )}m`;
      }

      if (difference < 86400) {
        return `${Math.floor(
          difference / 3600
        )}h`;
      }

      return `${Math.floor(
        difference / 86400
      )}d`;
    };


  return (
    <article
      className="post-card instagram-post"
    >

      {/* POST HEADER */}

      <div
        className="post-header instagram-post-header"
      >

        <div
          className="avatar clickable"
          onClick={() =>
            openProfile(userId)
          }
        >

          {post.profilePicture ? (

            <img
              src={
                post.profilePicture
              }
              alt={
                post.name ||
                "Profile"
              }
            />

          ) : (

            post.name
              ?.charAt(0)
              .toUpperCase()

          )}

        </div>


        <div
          className="post-user-info clickable"
          onClick={() =>
            openProfile(userId)
          }
        >

          <strong>
            {post.username ||
              post.name}
          </strong>

          <span>
            {formatPostTime()}
          </span>

        </div>


        <div
          className="post-owner-actions"
        >

          {String(userId) ===
            String(currentUser?._id) && (

            <>

              <button
                type="button"
                className="edit-post"
                onClick={startEditPost}
                title="Edit post"
              >
                <FaEdit />
              </button>

              <button
                type="button"
                className="delete-post"
                onClick={deletePost}
                title="Delete post"
              >
                <FaTrash />
              </button>

            </>

          )}


          {String(userId) !==
            String(currentUser?._id) && (

            <button
              type="button"
              className="report-post"
              onClick={openReportBox}
              title="Report post"
            >
              <FaFlag />
            </button>

          )}

        </div>

      </div>


      {/* IMAGE / CAROUSEL */}

      {postImages.length > 0 && (

        <div
          className="instagram-media"
        >

          <img
            src={
              postImages[
                currentImage
              ]
            }
            alt="Post"
            onClick={() =>
              setShowImageViewer(
                true
              )
            }
          />


          {postImages.length > 1 && (

            <>

              <button
                type="button"
                className="
                  media-arrow
                  media-arrow-left
                "
                onClick={previousImage}
              >
                <FaChevronLeft />
              </button>

              <button
                type="button"
                className="
                  media-arrow
                  media-arrow-right
                "
                onClick={nextImage}
              >
                <FaChevronRight />
              </button>


              <div
                className="media-counter"
              >
                {currentImage + 1}
                {" / "}
                {postImages.length}
              </div>

            </>

          )}

        </div>

      )}


      {/* ======================================
          POST VIDEOS
      ====================================== */}

      {postVideos.length > 0 && (

        <div
          className="post-videos"
        >

          {postVideos.map(
            (
              video,
              index
            ) => (

              <div
                className="post-video-item"
                key={`video-${index}`}
              >

                <video
                  src={video}
                  controls
                  playsInline
                  preload="metadata"
                />

              </div>

            )
          )}

        </div>

      )}


      {/* EDIT POST */}

      {editingPost && (

        <div
          className="edit-post-area"
        >

          <textarea
            value={editContent}
            onChange={(event) =>
              setEditContent(
                event.target.value
              )
            }
          />


          {editImages.length > 0 && (

            <div
              className="edit-images-preview"
            >

              {editImages.map(
                (
                  image,
                  index
                ) => (

                  <div
                    className="edit-image-item"
                    key={index}
                  >

                    <img
                      src={image}
                      alt={`Edit ${index + 1}`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeEditImage(
                          index
                        )
                      }
                    >
                      <FaTimes />
                    </button>

                  </div>

                )
              )}

            </div>

          )}


          <input
            ref={
              editImageInputRef
            }
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={
              handleEditImageChange
            }
          />


          <button
            type="button"
            className="add-edit-image"
            onClick={() =>
              editImageInputRef.current?.click()
            }
          >
            <FaPlus />
            <FaImage />
          </button>


          <div
            className="edit-post-buttons"
          >

            <button
              type="button"
              className="save-post-edit"
              onClick={saveEditPost}
              disabled={savingEdit}
            >
              <FaCheck />
            </button>

            <button
              type="button"
              className="cancel-post-edit"
              onClick={cancelEditPost}
              disabled={savingEdit}
            >
              <FaTimes />
            </button>

          </div>

        </div>

      )}


      {/* ACTIONS */}

      <div
        className="instagram-actions"
      >

        <div
          className="instagram-left-actions"
        >

          <button
            type="button"
            onClick={toggleLike}
            className={
              post.liked
                ? "liked"
                : ""
            }
            title="Like"
          >

            {post.liked ? (
              <FaHeart />
            ) : (
              <FaRegHeart />
            )}

          </button>


          <button
            type="button"
            onClick={() =>
              setShowComments(
                !showComments
              )
            }
            title="Comment"
          >
            <FaRegComment />
          </button>


          <button
            type="button"
            onClick={toggleRepost}
            disabled={reposting}
            className={
              reposted
                ? "reposted"
                : ""
            }
            title={
              reposted
                ? "Undo repost"
                : "Repost"
            }
          >
            <FaRetweet />
          </button>


          <button
            type="button"
            onClick={sharePost}
            title="Share"
          >
            <FaShare />
          </button>

        </div>


        <button
          type="button"
          className="instagram-save"
          onClick={toggleSave}
          title="Save post"
        >

          {saved ? (
            <FaBookmark />
          ) : (
            <FaRegBookmark />
          )}

        </button>

      </div>


      {/* LIKE COUNT */}

      {(post.likes || 0) > 0 && (

        <div
          className="instagram-like-count"
        >

          <strong>
            {post.likes === 1
              ? "1 like"
              : `${post.likes} likes`}
          </strong>

        </div>

      )}


      {/* CAPTION */}

      {!editingPost &&
        post.content && (

          <div
            className="instagram-caption"
          >

            <strong
              className="clickable"
              onClick={() =>
                openProfile(userId)
              }
            >
              {post.username ||
                post.name}
            </strong>

            <span>
              {post.content}
            </span>

          </div>

        )}


      {/* COMMENTS */}

      {(post.comments?.length || 0) > 0 && (

        <button
          type="button"
          className="view-comments-button"
          onClick={() =>
            setShowComments(
              !showComments
            )
          }
        >

          {showComments
            ? "Hide comments"
            : `View all ${post.comments.length} comments`}

        </button>

      )}


      <div
        className="instagram-post-time"
      >
        {formatPostTime()}
      </div>


      {showComments && (

        <Comments
          post={post}
          token={token}
          currentUser={currentUser}
          onPostUpdate={onPostUpdate}
        />

      )}


      {/* REPORT MODAL */}

      {showReportBox && (

        <div
          className="report-modal-overlay"
          onClick={closeReportBox}
        >

          <div
            className="report-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div
              className="report-modal-header"
            >

              <h3>
                Report post
              </h3>

              <button
                type="button"
                onClick={closeReportBox}
                disabled={reporting}
              >
                <FaTimes />
              </button>

            </div>


            <p>
              Why are you reporting this post?
            </p>


            <select
              value={reportReason}
              onChange={(event) =>
                setReportReason(
                  event.target.value
                )
              }
            >

              <option value="">
                Select a reason
              </option>

              <option value="Spam">
                Spam
              </option>

              <option value="Harassment">
                Harassment
              </option>

              <option value="Inappropriate content">
                Inappropriate content
              </option>

              <option value="Fake information">
                Fake information
              </option>

              <option value="Other">
                Other
              </option>

            </select>


            {reportReason ===
              "Other" && (

              <textarea
                value={
                  customReportReason
                }
                placeholder="
                  Describe the reason...
                "
                maxLength={300}
                onChange={(event) =>
                  setCustomReportReason(
                    event.target.value
                  )
                }
              />

            )}


            <div
              className="
                report-modal-buttons
              "
            >

              <button
                type="button"
                onClick={closeReportBox}
                disabled={reporting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="
                  report-submit-button
                "
                onClick={reportPost}
                disabled={reporting}
              >

                {reporting
                  ? "Reporting..."
                  : "Report"}

              </button>

            </div>

          </div>

        </div>

      )}


      {/* FULL SCREEN IMAGE VIEWER */}

      {showImageViewer && (

        <div
          className="image-viewer-overlay"
          onClick={() =>
            setShowImageViewer(
              false
            )
          }
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background:
              "rgba(0, 0, 0, 0.92)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();

              setShowImageViewer(
                false
              );
            }}
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              border: "none",
              background:
                "transparent",
              color: "white",
              fontSize: "32px",
              cursor: "pointer",
              zIndex: 10001,
            }}
          >
            <FaTimes />
          </button>


          {postImages.length > 1 && (

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                previousImage();
              }}
              style={{
                position: "absolute",
                left: "20px",
                top: "50%",
                transform:
                  "translateY(-50%)",
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                border: "none",
                background:
                  "rgba(255, 255, 255, 0.2)",
                color: "white",
                fontSize: "24px",
                cursor: "pointer",
              }}
            >
              <FaChevronLeft />
            </button>

          )}


          <img
            src={
              postImages[
                currentImage
              ]
            }
            alt="Full screen"
            onClick={(event) =>
              event.stopPropagation()
            }
            style={{
              maxWidth: "90vw",
              maxHeight: "90vh",
              objectFit: "contain",
              borderRadius: "8px",
            }}
          />


          {postImages.length > 1 && (

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                nextImage();
              }}
              style={{
                position: "absolute",
                right: "20px",
                top: "50%",
                transform:
                  "translateY(-50%)",
                width: "50px",
                height: "50px",
                borderRadius: "50%",
                border: "none",
                background:
                  "rgba(255, 255, 255, 0.2)",
                color: "white",
                fontSize: "24px",
                cursor: "pointer",
              }}
            >
              <FaChevronRight />
            </button>

          )}

        </div>

      )}

    </article>
  );
}

export default PostCard;