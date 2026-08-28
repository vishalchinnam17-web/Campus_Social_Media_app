import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FaHeart,
  FaRegHeart,
  FaPaperPlane,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

const API =
  "http://localhost:5000/api";


function Home({
  token,
  currentUser,
  setPage,
  logout,
  openProfile,
}) {

  // ==========================================
  // POSTS
  // ==========================================

  const [
    posts,
    setPosts,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);


  // ==========================================
  // STORIES
  // ==========================================

  const [
    storyGroups,
    setStoryGroups,
  ] = useState([]);

  const [
    storiesLoading,
    setStoriesLoading,
  ] = useState(true);

  const [
    storyUploading,
    setStoryUploading,
  ] = useState(false);

  const [
    selectedStoryGroup,
    setSelectedStoryGroup,
  ] = useState(null);

  const [
    selectedStoryIndex,
    setSelectedStoryIndex,
  ] = useState(0);

  const storyInputRef =
    useRef(null);

  const storyTimerRef =
    useRef(null);

  const [
    storyProgress,
    setStoryProgress,
  ] = useState(0);

  const [
    storyMuted,
    setStoryMuted,
  ] = useState(false);


  // ==========================================
  // STORY LIKE + REPLY
  // ==========================================

  const [
    storyReply,
    setStoryReply,
  ] = useState("");

  const [
    storyReplySending,
    setStoryReplySending,
  ] = useState(false);

  const [
    storyLikeLoading,
    setStoryLikeLoading,
  ] = useState(false);


  // ==========================================
  // STORY EDITOR
  // ==========================================

  const [
    storyEditorOpen,
    setStoryEditorOpen,
  ] = useState(false);

  const [
    storyFile,
    setStoryFile,
  ] = useState(null);

  const [
    storyPreview,
    setStoryPreview,
  ] = useState("");

  const [
    storyMediaType,
    setStoryMediaType,
  ] = useState("");

  const [
    storyCaption,
    setStoryCaption,
  ] = useState("");

  const [
    storyFilter,
    setStoryFilter,
  ] = useState("normal");

  const [
    storyBrightness,
    setStoryBrightness,
  ] = useState(100);

  const [
    storyContrast,
    setStoryContrast,
  ] = useState(100);

  const [
    storySaturation,
    setStorySaturation,
  ] = useState(100);


  // ==========================================
  // POST SEARCH
  // ==========================================

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");


  // ==========================================
  // SHARED POST
  // ==========================================

  const sharedPostId =
    new URLSearchParams(
      window.location.search
    ).get("post");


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
  // LOAD STORIES
  // ==========================================

  const loadStories =
    async () => {

      try {

        setStoriesLoading(true);

        const response =
          await fetch(
            `${API}/stories`,
            {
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
            "Failed to load stories"
          );
        }

        setStoryGroups(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {

        console.error(
          "LOAD STORIES ERROR:",
          error
        );

        setStoryGroups([]);

      } finally {

        setStoriesLoading(false);

      }
    };


  // ==========================================
  // LOAD POSTS
  // ==========================================

  const loadPosts =
    async () => {

      try {

        setLoading(true);

        const response =
          await fetch(
            `${API}/posts`,
            {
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
            "Failed to load posts"
          );
        }

        setPosts(data);

      } catch (error) {

        alert(
          error.message
        );

      } finally {

        setLoading(false);

      }
    };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    if (!token) {
      return;
    }

    loadPosts();
    loadStories();

  }, [token]);


  // ==========================================
  // STORY FILTER
  // ==========================================

  const getStoryFilterValue =
    () => {

      const filters = {
        normal: "",
        bw: "grayscale(100%)",
        warm:
          "sepia(30%) saturate(125%)",
        cool:
          "saturate(110%) hue-rotate(10deg)",
        vintage:
          "sepia(45%) contrast(90%)",
        bright:
          "brightness(112%) saturate(110%)",
      };

      return [
        filters[storyFilter] || "",
        `brightness(${storyBrightness}%)`,
        `contrast(${storyContrast}%)`,
        `saturate(${storySaturation}%)`,
      ]
        .filter(Boolean)
        .join(" ");
    };


  // ==========================================
  // STORY UPLOAD
  // ==========================================

  const handleStoryUpload =
    (event) => {

      const file =
        event.target.files?.[0];

      if (!file) {
        return;
      }

      const isImage =
        file.type.startsWith(
          "image/"
        );

      const isVideo =
        file.type.startsWith(
          "video/"
        );

      if (
        !isImage &&
        !isVideo
      ) {

        alert(
          "Please select an image or video."
        );

        event.target.value = "";

        return;
      }

      const maxSize =
        7 * 1024 * 1024;

      if (
        file.size > maxSize
      ) {

        alert(
          "Story file must be smaller than 7 MB."
        );

        event.target.value = "";

        return;
      }

      if (storyPreview) {
        URL.revokeObjectURL(
          storyPreview
        );
      }

      setStoryFile(file);

      setStoryPreview(
        URL.createObjectURL(file)
      );

      setStoryMediaType(
        isVideo
          ? "video"
          : "image"
      );

      setStoryCaption("");

      setStoryFilter("normal");

      setStoryBrightness(100);

      setStoryContrast(100);

      setStorySaturation(100);

      setStoryEditorOpen(true);

      event.target.value = "";
    };


  // ==========================================
  // CREATE FILTERED IMAGE
  // ==========================================

  const createEditedImage =
    (file) =>
      new Promise(
        (resolve, reject) => {

          if (
            !file ||
            !file.type.startsWith(
              "image/"
            )
          ) {

            resolve(file);

            return;
          }

          const image =
            new Image();

          const sourceUrl =
            URL.createObjectURL(file);

          image.onload =
            () => {

              const canvas =
                document.createElement(
                  "canvas"
                );

              canvas.width =
                image.naturalWidth;

              canvas.height =
                image.naturalHeight;

              const context =
                canvas.getContext("2d");

              context.filter =
                getStoryFilterValue();

              context.drawImage(
                image,
                0,
                0
              );

              URL.revokeObjectURL(
                sourceUrl
              );

              canvas.toBlob(
                (blob) => {

                  if (!blob) {

                    reject(
                      new Error(
                        "Unable to process image."
                      )
                    );

                    return;
                  }

                  resolve(blob);

                },
                "image/jpeg",
                0.92
              );
            };

          image.onerror =
            () => {

              URL.revokeObjectURL(
                sourceUrl
              );

              reject(
                new Error(
                  "Unable to process image."
                )
              );
            };

          image.src =
            sourceUrl;
        }
      );


  // ==========================================
  // CLOSE STORY EDITOR
  // ==========================================

  const closeStoryEditor =
    () => {

      if (storyPreview) {

        URL.revokeObjectURL(
          storyPreview
        );
      }

      setStoryEditorOpen(false);

      setStoryFile(null);

      setStoryPreview("");

      setStoryMediaType("");

      setStoryCaption("");

      setStoryFilter("normal");

      setStoryBrightness(100);

      setStoryContrast(100);

      setStorySaturation(100);
    };


  // ==========================================
  // PUBLISH STORY
  // ==========================================

  const publishStory =
    async () => {

      if (!storyFile) {
        return;
      }

      try {

        setStoryUploading(true);

        let media;

        if (
          storyMediaType ===
          "image"
        ) {

          const editedImage =
            await createEditedImage(
              storyFile
            );

          media =
            await fileToBase64(
              editedImage
            );

        } else {

          media =
            await fileToBase64(
              storyFile
            );
        }

        const response =
          await fetch(
            `${API}/stories`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify({
                  mediaType:
                    storyMediaType,

                  media,

                  caption:
                    storyCaption.trim(),
                }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {

          throw new Error(
            data.message ||
            "Unable to create story"
          );
        }

        closeStoryEditor();

        await loadStories();

      } catch (error) {

        console.error(
          "CREATE STORY ERROR:",
          error
        );

        alert(
          error.message ||
          "Unable to create story"
        );

      } finally {

        setStoryUploading(false);

      }
    };


  // ==========================================
  // OPEN STORY
  // ==========================================

  const openStory =
    async (group) => {

      if (
        !group?.stories?.length
      ) {
        return;
      }

      setSelectedStoryGroup(
        group
      );

      setSelectedStoryIndex(0);

      setStoryReply("");

      setStoryMuted(false);

      const isOwnStory =
        String(group.user?._id) ===
        String(currentUser?._id);

      if (!isOwnStory) {

        markStoryViewed(
          group.stories[0]._id
        );
      }
    };


  // ==========================================
  // MARK STORY VIEWED
  // ==========================================

  const markStoryViewed =
    async (storyId) => {

      if (!storyId) {
        return;
      }

      try {

        await fetch(
          `${API}/stories/${storyId}/view`,
          {
            method: "PUT",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        setStoryGroups(
          (oldGroups) =>
            oldGroups.map(
              (group) => {

                if (
                  group.user?._id ===
                  selectedStoryGroup?.user?._id
                ) {

                  return {
                    ...group,
                    hasUnseen: false,
                  };
                }

                return group;
              }
            )
        );

      } catch (error) {

        console.error(
          "MARK VIEW ERROR:",
          error
        );
      }
    };


  // ==========================================
  // CURRENT STORY
  // ==========================================

  const currentStory =
    selectedStoryGroup?.stories?.[
      selectedStoryIndex
    ];

  const isOwnSelectedStory =
    String(
      selectedStoryGroup?.user?._id
    ) ===
    String(
      currentUser?._id
    );

  const ownStoryGroup =
    storyGroups.find(
      (group) =>
        String(
          group.user?._id
        ) ===
        String(
          currentUser?._id
        )
    );


  // ==========================================
  // UPDATE STORY LOCALLY
  // ==========================================

  const updateStoryEverywhere =
    (
      storyId,
      changes
    ) => {

      setStoryGroups(
        (oldGroups) =>
          oldGroups.map(
            (group) => ({
              ...group,

              stories:
                group.stories.map(
                  (story) =>
                    story._id ===
                    storyId
                      ? {
                          ...story,
                          ...changes,
                        }
                      : story
                ),
            })
          )
      );

      setSelectedStoryGroup(
        (oldGroup) => {

          if (!oldGroup) {
            return oldGroup;
          }

          return {
            ...oldGroup,

            stories:
              oldGroup.stories.map(
                (story) =>
                  story._id ===
                  storyId
                    ? {
                        ...story,
                        ...changes,
                      }
                    : story
              ),
          };
        }
      );
    };


  // ==========================================
  // LIKE / UNLIKE STORY
  // ==========================================

  const toggleStoryLike =
    async (event) => {

      event?.stopPropagation();

      if (
        !currentStory?._id ||
        storyLikeLoading
      ) {
        return;
      }

      try {

        setStoryLikeLoading(true);

        const response =
          await fetch(
            `${API}/stories/${currentStory._id}/like`,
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
            "Unable to update story like"
          );
        }

        updateStoryEverywhere(
          currentStory._id,
          {
            likedByCurrentUser:
              data.liked,

            likesCount:
              data.likesCount,
          }
        );

      } catch (error) {

        console.error(
          "STORY LIKE ERROR:",
          error
        );

        alert(
          error.message ||
          "Unable to update story like"
        );

      } finally {

        setStoryLikeLoading(false);

      }
    };


  // ==========================================
  // SEND STORY REPLY
  // ==========================================

  const sendStoryReply =
    async (event) => {

      event.preventDefault();

      event.stopPropagation();

      const text =
        storyReply.trim();

      if (
        !text ||
        !currentStory?._id ||
        storyReplySending
      ) {
        return;
      }

      try {

        setStoryReplySending(true);

        const response =
          await fetch(
            `${API}/stories/${currentStory._id}/reply`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify({
                  text,
                }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {

          throw new Error(
            data.message ||
            "Unable to send reply"
          );
        }

        updateStoryEverywhere(
          currentStory._id,
          {
            repliesCount:
              (
                currentStory.repliesCount ||
                currentStory.replies?.length ||
                0
              ) + 1,
          }
        );

        setStoryReply("");

      } catch (error) {

        console.error(
          "STORY REPLY ERROR:",
          error
        );

        alert(
          error.message ||
          "Unable to send reply"
        );

      } finally {

        setStoryReplySending(false);

      }
    };


  // ==========================================
  // NEXT STORY
  // ==========================================

  const nextStory =
    () => {

      if (
        !selectedStoryGroup
      ) {
        return;
      }

      setStoryReply("");

      const stories =
        selectedStoryGroup.stories ||
        [];

      if (
        selectedStoryIndex <
        stories.length - 1
      ) {

        const nextIndex =
          selectedStoryIndex + 1;

        setSelectedStoryIndex(
          nextIndex
        );

        if (
          !isOwnSelectedStory
        ) {

          markStoryViewed(
            stories[nextIndex]._id
          );
        }

        return;
      }

      const currentGroupIndex =
        storyGroups.findIndex(
          (group) =>
            String(
              group.user?._id
            ) ===
            String(
              selectedStoryGroup.user?._id
            )
        );

      if (
        currentGroupIndex !== -1 &&
        currentGroupIndex <
          storyGroups.length - 1
      ) {

        const nextGroup =
          storyGroups[
            currentGroupIndex + 1
          ];

        setSelectedStoryGroup(
          nextGroup
        );

        setSelectedStoryIndex(0);

        const isCurrentUserStory =
          String(
            nextGroup.user?._id
          ) ===
          String(
            currentUser?._id
          );

        if (
          !isCurrentUserStory &&
          nextGroup.stories?.[0]
        ) {

          markStoryViewed(
            nextGroup.stories[0]._id
          );
        }

        return;
      }

      closeStoryViewer();
    };


  // ==========================================
  // PREVIOUS STORY
  // ==========================================

  const previousStory =
    () => {

      if (
        !selectedStoryGroup
      ) {
        return;
      }

      setStoryReply("");

      const stories =
        selectedStoryGroup.stories ||
        [];

      if (
        selectedStoryIndex > 0
      ) {

        const previousIndex =
          selectedStoryIndex - 1;

        setSelectedStoryIndex(
          previousIndex
        );

        if (
          !isOwnSelectedStory
        ) {

          markStoryViewed(
            stories[
              previousIndex
            ]._id
          );
        }

        return;
      }

      const currentGroupIndex =
        storyGroups.findIndex(
          (group) =>
            String(
              group.user?._id
            ) ===
            String(
              selectedStoryGroup.user?._id
            )
        );

      if (
        currentGroupIndex > 0
      ) {

        const previousGroup =
          storyGroups[
            currentGroupIndex - 1
          ];

        const previousIndex =
          previousGroup.stories.length - 1;

        setSelectedStoryGroup(
          previousGroup
        );

        setSelectedStoryIndex(
          previousIndex
        );

        const isCurrentUserStory =
          String(
            previousGroup.user?._id
          ) ===
          String(
            currentUser?._id
          );

        if (
          !isCurrentUserStory
        ) {

          markStoryViewed(
            previousGroup.stories[
              previousIndex
            ]._id
          );
        }
      }
    };


  // ==========================================
  // CLOSE STORY VIEWER
  // ==========================================

  const closeStoryViewer =
    () => {

      setSelectedStoryGroup(null);

      setSelectedStoryIndex(0);

      setStoryReply("");

      setStoryProgress(0);
    };


  // ==========================================
  // DELETE STORY
  // ==========================================

  const deleteCurrentStory =
    async () => {

      if (
        !currentStory?._id
      ) {
        return;
      }

      if (
        !window.confirm(
          "Delete this story?"
        )
      ) {
        return;
      }

      try {

        const response =
          await fetch(
            `${API}/stories/${currentStory._id}`,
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
            "Unable to delete story"
          );
        }

        const remainingStories =
          selectedStoryGroup.stories.filter(
            (story) =>
              story._id !==
              currentStory._id
          );

        if (
          remainingStories.length === 0
        ) {

          closeStoryViewer();

        } else {

          setSelectedStoryGroup({
            ...selectedStoryGroup,
            stories:
              remainingStories,
          });

          setSelectedStoryIndex(
            (oldIndex) =>
              Math.min(
                oldIndex,
                remainingStories.length - 1
              )
          );
        }

        await loadStories();

      } catch (error) {

        alert(
          error.message ||
          "Unable to delete story"
        );
      }
    };


  // ==========================================
  // STORY TIME
  // ==========================================

  const getStoryTime =
    (date) => {

      if (!date) {
        return "";
      }

      const difference =
        new Date() -
        new Date(date);

      const minutes =
        Math.floor(
          difference /
          (1000 * 60)
        );

      if (minutes < 1) {
        return "Just now";
      }

      if (minutes < 60) {
        return `${minutes}m`;
      }

      const hours =
        Math.floor(
          minutes / 60
        );

      if (hours < 24) {
        return `${hours}h`;
      }

      return new Date(
        date
      ).toLocaleDateString();
    };


  // ==========================================
  // AUTO PROGRESS
  // ==========================================

  useEffect(() => {

    if (
      !selectedStoryGroup ||
      !currentStory
    ) {

      setStoryProgress(0);

      return;
    }

    setStoryProgress(0);

    if (
      currentStory.mediaType ===
      "video"
    ) {
      return;
    }

    const duration = 5000;

    const startedAt =
      Date.now();

    storyTimerRef.current =
      setInterval(
        () => {

          const progress =
            Math.min(
              (
                (
                  Date.now() -
                  startedAt
                ) /
                duration
              ) * 100,
              100
            );

          setStoryProgress(
            progress
          );

          if (
            progress >= 100
          ) {

            clearInterval(
              storyTimerRef.current
            );

            nextStory();
          }

        },
        50
      );

    return () => {

      clearInterval(
        storyTimerRef.current
      );
    };

  }, [
    selectedStoryGroup,
    selectedStoryIndex,
    currentStory?._id,
  ]);


  // ==========================================
  // KEYBOARD CONTROLS
  // ==========================================

  useEffect(() => {

    if (!selectedStoryGroup) {
      return;
    }

    const handleKeyDown =
      (event) => {

        if (
          event.key === "Escape"
        ) {
          closeStoryViewer();
        }

        if (
          event.key === "ArrowRight"
        ) {
          nextStory();
        }

        if (
          event.key === "ArrowLeft"
        ) {
          previousStory();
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
    selectedStoryGroup,
    selectedStoryIndex,
    storyGroups,
  ]);


  // ==========================================
  // FILTER POSTS
  // ==========================================

  const filteredPosts =
    posts.filter(
      (post) => {

        const search =
          searchQuery
            .trim()
            .toLowerCase();

        if (!search) {
          return true;
        }

        return (
          (
            post.content || ""
          )
            .toLowerCase()
            .includes(search) ||

          (
            post.name || ""
          )
            .toLowerCase()
            .includes(search) ||

          (
            post.username || ""
          )
            .toLowerCase()
            .includes(search)
        );
      }
    );


  // ==========================================
  // SHARED POST SCROLL
  // ==========================================

  useEffect(() => {

    if (
      loading ||
      !sharedPostId ||
      posts.length === 0
    ) {
      return;
    }

    setTimeout(
      () => {

        const postElement =
          document.getElementById(
            `post-${sharedPostId}`
          );

        if (postElement) {

          postElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });

          postElement.classList.add(
            "shared-post-highlight"
          );

          setTimeout(
            () => {

              postElement.classList.remove(
                "shared-post-highlight"
              );

            },
            3000
          );
        }

      },
      300
    );

  }, [
    loading,
    posts,
    sharedPostId,
  ]);


  // ==========================================
  // POST UPDATE
  // ==========================================

  const updatePost =
    (updatedPost) => {

      setPosts(
        (oldPosts) =>
          oldPosts.map(
            (post) =>
              post._id ===
              updatedPost._id
                ? updatedPost
                : post
          )
      );
    };


  const deletePost =
    (postId) => {

      setPosts(
        (oldPosts) =>
          oldPosts.filter(
            (post) =>
              post._id !== postId
          )
      );
    };


  return (
    <>

      <Navbar
        currentUser={currentUser}
        setPage={setPage}
        openProfile={openProfile}
        token={token}
      />


      <main className="main-layout">

        <Sidebar
          currentUser={currentUser}
          setPage={setPage}
          logout={logout}
          openProfile={openProfile}
        />


        {/* MAIN FEED */}

        <section className="feed instagram-feed">


          {/* STORIES */}

          <section className="stories-section">

            <div className="stories-header">

              <div>

                <h3>
                  Stories
                </h3>

                <p>
                  Share moments that disappear
                  after 24 hours
                </p>

              </div>

            </div>


            <div className="stories-scroll">


              {/* YOUR STORY */}

              <div
                className="story-card your-story-card"
                onClick={() => {

                  if (
                    ownStoryGroup?.stories
                      ?.length
                  ) {

                    openStory(
                      ownStoryGroup
                    );

                  } else {

                    storyInputRef
                      .current
                      ?.click();
                  }
                }}
              >

                <div className="story-image-wrapper your-story-image">

                  {currentUser?.profilePicture ? (

                    <img
                      src={
                        currentUser
                          .profilePicture
                      }
                      alt={
                        currentUser.name
                      }
                    />

                  ) : (

                    <span className="story-initial">

                      {currentUser?.name
                        ?.charAt(0)
                        ?.toUpperCase() ||
                        "U"}

                    </span>

                  )}


                  <button
                    type="button"
                    className="add-story-button"
                    onClick={(event) => {

                      event.stopPropagation();

                      storyInputRef
                        .current
                        ?.click();
                    }}
                    disabled={
                      storyUploading
                    }
                    title="Add story"
                  >
                    {storyUploading
                      ? "..."
                      : "+"}
                  </button>

                </div>

                <span className="story-name">

                  {storyUploading
                    ? "Uploading..."
                    : "Your Story"}

                </span>

              </div>


              {/* OTHER STORIES */}

              {!storiesLoading &&
                storyGroups
                  .filter(
                    (group) =>
                      String(
                        group.user?._id
                      ) !==
                      String(
                        currentUser?._id
                      )
                  )
                  .map(
                    (group) => (

                      <div
                        key={
                          group.user?._id
                        }
                        className={`
                          story-card
                          ${
                            group.hasUnseen
                              ? "story-unseen"
                              : "story-seen"
                          }
                        `}
                        onClick={() =>
                          openStory(
                            group
                          )
                        }
                      >

                        <div className="story-image-wrapper">

                          {group.user
                            ?.profilePicture ? (

                            <img
                              src={
                                group.user
                                  .profilePicture
                              }
                              alt={
                                group.user.name
                              }
                            />

                          ) : (

                            <span className="story-initial">

                              {group.user
                                ?.name
                                ?.charAt(0)
                                ?.toUpperCase() ||
                                "U"}

                            </span>

                          )}

                        </div>


                        <span className="story-name">

                          {group.user
                            ?.username ||
                            group.user
                              ?.name}

                        </span>


                        {group.stories
                          ?.length > 1 && (

                          <span className="story-count">

                            {group.stories.length}

                          </span>

                        )}

                      </div>

                    )
                  )}


              {storiesLoading && (

                <div className="stories-loading">

                  Loading stories...

                </div>

              )}

            </div>


            <input
              ref={storyInputRef}
              type="file"
              accept="image/*,video/*"
              hidden
              onChange={
                handleStoryUpload
              }
            />

          </section>


          {/* CREATE POST */}

          <CreatePost
            token={token}
            currentUser={currentUser}
            onPostCreated={(newPost) =>
              setPosts(
                (oldPosts) => [
                  newPost,
                  ...oldPosts,
                ]
              )
            }
          />


          {/* SEARCH */}

          <div className="post-search-container">

            <input
              type="text"
              className="post-search-input"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(
                  event.target.value
                )
              }
              placeholder="Search posts, students..."
            />

            {searchQuery && (

              <button
                type="button"
                className="clear-post-search"
                onClick={() =>
                  setSearchQuery("")
                }
              >
                Clear
              </button>

            )}

          </div>


          {!loading &&
            searchQuery.trim() && (

              <p className="search-results-text">

                {filteredPosts.length} result
                {filteredPosts.length !== 1
                  ? "s"
                  : ""} found

              </p>

            )}


          {loading && (

            <div className="feed-loading">

              <p>
                Loading posts...
              </p>

            </div>

          )}


          {!loading &&
            posts.length === 0 && (

              <div className="feed-empty">

                <h3>
                  No posts yet
                </h3>

                <p>
                  Be the first to share
                  something with camPUs.
                </p>

              </div>

            )}


          {!loading &&
            posts.length > 0 &&
            filteredPosts.length === 0 && (

              <div className="feed-empty">

                <h3>
                  No posts found
                </h3>

                <p>
                  Try searching with a
                  different keyword.
                </p>

              </div>

            )}


          {!loading &&
            filteredPosts.map(
              (post) => (

                <div
                  key={post._id}
                  id={`post-${post._id}`}
                >

                  <PostCard
                    post={post}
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


        {/* RIGHT SIDEBAR */}

        <aside className="right-sidebar instagram-right-sidebar">

          <div className="welcome-card">

            <div className="welcome-user">

              <div className="welcome-avatar">

                {currentUser?.profilePicture ? (

                  <img
                    src={
                      currentUser
                        .profilePicture
                    }
                    alt={
                      currentUser.name
                    }
                  />

                ) : (

                  <span>

                    {currentUser?.name
                      ?.charAt(0)
                      ?.toUpperCase()}

                  </span>

                )}

              </div>


              <div>

                <strong>
                  {currentUser?.username}
                </strong>

                <p>
                  {currentUser?.name}
                </p>

              </div>

            </div>

          </div>


          <div className="suggestions-header">

            <h4>
              Discover camPUs
            </h4>

            <button
              onClick={() =>
                setPage(
                  "explore"
                )
              }
            >
              See All
            </button>

          </div>


          <div className="discover-card">

            <h3>
              Find students
            </h3>

            <p>
              Discover students,
              connect and share
              your campus life.
            </p>

            <button
              className="discover-button"
              onClick={() =>
                setPage(
                  "explore"
                )
              }
            >
              Explore Students
            </button>

          </div>


          <div className="sidebar-footer">

            <p>
              © 2026 camPUs
            </p>

            <p>
              Campus • Friends • Ideas
            </p>

          </div>

        </aside>

      </main>


      {/* STORY EDITOR */}

      {storyEditorOpen &&
        storyPreview && (

          <div className="story-editor-overlay">

            <div className="story-editor">

              <div className="story-editor-header">

                <h3>
                  Edit Story
                </h3>

                <button
                  type="button"
                  onClick={
                    closeStoryEditor
                  }
                >
                  ×
                </button>

              </div>


              <div className="story-editor-preview">

                {storyMediaType ===
                "video" ? (

                  <video
                    src={storyPreview}
                    controls
                    autoPlay
                    muted
                    playsInline
                    style={{
                      filter:
                        getStoryFilterValue(),
                    }}
                  />

                ) : (

                  <img
                    src={storyPreview}
                    alt="Story preview"
                    style={{
                      filter:
                        getStoryFilterValue(),
                    }}
                  />

                )}


                {storyCaption.trim() && (

                  <div className="story-editor-caption-preview">

                    {storyCaption}

                  </div>

                )}

              </div>


              <div className="story-filter-row">

                {[
                  ["normal", "Normal"],
                  ["bw", "B&W"],
                  ["warm", "Warm"],
                  ["cool", "Cool"],
                  ["vintage", "Vintage"],
                  ["bright", "Bright"],
                ].map(
                  ([value, label]) => (

                    <button
                      type="button"
                      key={value}
                      className={
                        storyFilter === value
                          ? "story-filter-active"
                          : ""
                      }
                      onClick={() =>
                        setStoryFilter(
                          value
                        )
                      }
                    >
                      {label}
                    </button>

                  )
                )}

              </div>


              <div className="story-adjustments">

                <label>
                  Brightness
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={
                      storyBrightness
                    }
                    onChange={(event) =>
                      setStoryBrightness(
                        Number(
                          event.target.value
                        )
                      )
                    }
                  />
                </label>


                <label>
                  Contrast
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={
                      storyContrast
                    }
                    onChange={(event) =>
                      setStoryContrast(
                        Number(
                          event.target.value
                        )
                      )
                    }
                  />
                </label>


                <label>
                  Saturation
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={
                      storySaturation
                    }
                    onChange={(event) =>
                      setStorySaturation(
                        Number(
                          event.target.value
                        )
                      )
                    }
                  />
                </label>

              </div>


              <textarea
                className="story-caption-input"
                value={storyCaption}
                onChange={(event) =>
                  setStoryCaption(
                    event.target.value
                  )
                }
                maxLength={500}
                placeholder="Write a caption..."
              />


              <div className="story-editor-actions">

                <button
                  type="button"
                  onClick={
                    closeStoryEditor
                  }
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={
                    publishStory
                  }
                  disabled={
                    storyUploading
                  }
                >
                  {storyUploading
                    ? "Sharing..."
                    : "Share Story"}

                </button>

              </div>

            </div>

          </div>

        )}


      {/* STORY VIEWER */}

      {selectedStoryGroup &&
        currentStory && (

          <div
            className="story-viewer-overlay"
          >

            <div
              className="story-viewer"
            >


              {/* PROGRESS */}

              <div className="story-progress-container">

                {selectedStoryGroup.stories.map(
                  (story, index) => (

                    <div
                      className="story-progress-track"
                      key={story._id}
                    >

                      <div
                        className="story-progress-bar"
                        style={{
                          width:
                            index <
                            selectedStoryIndex
                              ? "100%"
                              : index ===
                                selectedStoryIndex
                                ? `${storyProgress}%`
                                : "0%",
                        }}
                      />

                    </div>

                  )
                )}

              </div>


              {/* HEADER */}

              <div className="story-viewer-header">

                <div className="story-viewer-user">

                  <div className="story-viewer-avatar">

                    {selectedStoryGroup.user
                      ?.profilePicture ? (

                      <img
                        src={
                          selectedStoryGroup
                            .user
                            .profilePicture
                        }
                        alt={
                          selectedStoryGroup
                            .user
                            .name
                        }
                      />

                    ) : (

                      <span>

                        {selectedStoryGroup.user
                          ?.name
                          ?.charAt(0)
                          ?.toUpperCase() ||
                          "U"}

                      </span>

                    )}

                  </div>


                  <div>

                    <strong>

                      {isOwnSelectedStory
                        ? "Your Story"
                        : selectedStoryGroup
                          .user
                          ?.username}

                    </strong>

                    <span>

                      {getStoryTime(
                        currentStory.createdAt
                      )}

                    </span>

                  </div>

                </div>


                <div className="story-viewer-actions">

                  {isOwnSelectedStory && (

                    <button
                      type="button"
                      className="delete-story-button"
                      onClick={
                        deleteCurrentStory
                      }
                    >
                      Delete
                    </button>

                  )}


                  {currentStory.mediaType ===
                    "video" && (

                    <button
                      type="button"
                      className="story-mute-button"
                      onClick={() =>
                        setStoryMuted(
                          (value) =>
                            !value
                        )
                      }
                    >
                      {storyMuted
                        ? "Unmute"
                        : "Mute"}
                    </button>

                  )}


                  <button
                    type="button"
                    className="close-story-button"
                    onClick={
                      closeStoryViewer
                    }
                  >
                    ×
                  </button>

                </div>

              </div>


              {/* MEDIA */}

              <div className="story-media-container">

                {currentStory.mediaType ===
                "video" ? (

                  <video
                    key={
                      currentStory._id
                    }
                    src={
                      currentStory.media
                    }
                    autoPlay
                    playsInline
                    muted={storyMuted}
                    onTimeUpdate={(event) => {

                      const video =
                        event.currentTarget;

                      if (
                        video.duration &&
                        Number.isFinite(
                          video.duration
                        )
                      ) {

                        setStoryProgress(
                          Math.min(
                            (
                              video.currentTime /
                              video.duration
                            ) * 100,
                            100
                          )
                        );
                      }
                    }}
                    onEnded={
                      nextStory
                    }
                  />

                ) : (

                  <img
                    src={
                      currentStory.media
                    }
                    alt="Story"
                  />

                )}

              </div>


              {/* CAPTION */}

              {currentStory.caption && (

                <div className="story-caption">

                  {currentStory.caption}

                </div>

              )}


              {/* LIKE + REPLY */}

              <div
                className="story-interactions"
                onClick={(event) =>
                  event.stopPropagation()
                }
              >

                {!isOwnSelectedStory && (

                  <form
                    className="story-reply-form"
                    onSubmit={
                      sendStoryReply
                    }
                  >

                    <input
                      type="text"
                      value={storyReply}
                      onChange={(event) =>
                        setStoryReply(
                          event.target.value
                        )
                      }
                      placeholder="Reply to story..."
                      maxLength={500}
                    />

                    <button
                      type="submit"
                      disabled={
                        !storyReply.trim() ||
                        storyReplySending
                      }
                      title="Send reply"
                    >
                      <FaPaperPlane />
                    </button>

                  </form>

                )}


                {isOwnSelectedStory && (

                  <div className="story-owner-info">

                    <span>

                      👁️{" "}
                      {currentStory.viewers
                        ?.length || 0}

                    </span>

                    <span>

                      ❤️{" "}
                      {currentStory.likesCount ??
                        currentStory.likes
                          ?.length ??
                        0}

                    </span>

                    <span>

                      💬{" "}
                      {currentStory.repliesCount ??
                        currentStory.replies
                          ?.length ??
                        0}

                    </span>

                  </div>

                )}


                {!isOwnSelectedStory && (

                  <button
                    type="button"
                    className={`
                      story-like-button
                      ${
                        currentStory
                          .likedByCurrentUser
                          ? "story-liked"
                          : ""
                      }
                    `}
                    onClick={
                      toggleStoryLike
                    }
                    disabled={
                      storyLikeLoading
                    }
                    title={
                      currentStory
                        .likedByCurrentUser
                        ? "Unlike"
                        : "Like"
                    }
                  >

                    {currentStory
                      .likedByCurrentUser ? (

                      <FaHeart />

                    ) : (

                      <FaRegHeart />

                    )}

                  </button>

                )}

              </div>


              {/* PREVIOUS */}

              <button
                type="button"
                className="
                  story-nav-button
                  story-previous
                "
                onClick={
                  previousStory
                }
                title="Previous story"
              >
                ‹
              </button>


              {/* NEXT */}

              <button
                type="button"
                className="
                  story-nav-button
                  story-next
                "
                onClick={
                  nextStory
                }
                title="Next story"
              >
                ›
              </button>

            </div>

          </div>

        )}

    </>
  );
}


export default Home;