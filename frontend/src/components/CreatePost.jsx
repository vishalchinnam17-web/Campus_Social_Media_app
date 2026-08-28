import {
  useRef,
  useState,
} from "react";

import {
  FaImage,
  FaTimes,
  FaPlus,
  FaEdit,
  FaUndo,
  FaSave,
  FaChevronLeft,
  FaChevronRight,
  FaVolumeMute,
  FaVolumeUp,
  FaPlay,
  FaPause,
} from "react-icons/fa";

const API =
  "http://localhost:5000/api";

function CreatePost({
  token,
  currentUser,
  onPostCreated,
}) {

  // ==========================================
  // POST CONTENT
  // ==========================================

  const [
    content,
    setContent,
  ] = useState("");


  // ==========================================
  // IMAGES
  // ==========================================

  const [
    images,
    setImages,
  ] = useState([]);


  // ==========================================
  // VIDEOS
  // ==========================================

  const [
    videos,
    setVideos,
  ] = useState([]);


  // ==========================================
  // LOADING
  // ==========================================

  const [
    loading,
    setLoading,
  ] = useState(false);


  // ==========================================
  // PHOTO EDITOR
  // ==========================================

  const [
    editingImageIndex,
    setEditingImageIndex,
  ] = useState(null);

  const [
    editingImage,
    setEditingImage,
  ] = useState("");

  const [
    rotation,
    setRotation,
  ] = useState(0);

  const [
    zoom,
    setZoom,
  ] = useState(1);

  const [
    brightness,
    setBrightness,
  ] = useState(100);

  const [
    contrast,
    setContrast,
  ] = useState(100);

  const [
    grayscale,
    setGrayscale,
  ] = useState(0);

  const imageEditorRef =
    useRef(null);


  // ==========================================
  // VIDEO EDITOR
  // ==========================================

  const [
    editingVideoIndex,
    setEditingVideoIndex,
  ] = useState(null);

  const [
    editingVideo,
    setEditingVideo,
  ] = useState("");

  const [
    videoRotation,
    setVideoRotation,
  ] = useState(0);

  const [
    videoBrightness,
    setVideoBrightness,
  ] = useState(100);

  const [
    videoContrast,
    setVideoContrast,
  ] = useState(100);

  const [
    videoGrayscale,
    setVideoGrayscale,
  ] = useState(0);

  const [
    videoMuted,
    setVideoMuted,
  ] = useState(false);

  const [
    videoDuration,
    setVideoDuration,
  ] = useState(0);

  const [
    trimStart,
    setTrimStart,
  ] = useState(0);

  const [
    trimEnd,
    setTrimEnd,
  ] = useState(0);

  const [
    videoPlaying,
    setVideoPlaying,
  ] = useState(false);

  const videoEditorRef =
    useRef(null);


  // ==========================================
  // FILE INPUT
  // ==========================================

  const fileInputRef =
    useRef(null);


  // ==========================================
  // TOTAL MEDIA
  // ==========================================

  const totalMedia =
    images.length +
    videos.length;


  // ==========================================
  // CHECK POST CONTENT
  // ==========================================

  const hasPostContent =
    content.trim().length > 0 ||
    images.length > 0 ||
    videos.length > 0;


  // ==========================================
  // CONVERT FILE TO BASE64
  // ==========================================

  const fileToBase64 =
    (file) =>
      new Promise(
        (resolve, reject) => {

          const reader =
            new FileReader();

          reader.onload =
            () => {
              resolve(
                reader.result
              );
            };

          reader.onerror =
            reject;

          reader.readAsDataURL(
            file
          );

        }
      );


  // ==========================================
  // GET VIDEO DURATION
  // ==========================================

  const getVideoDuration =
    (file) =>
      new Promise(
        (resolve, reject) => {

          const video =
            document.createElement(
              "video"
            );

          video.preload =
            "metadata";

          video.onloadedmetadata =
            () => {

              window.URL.revokeObjectURL(
                video.src
              );

              resolve(
                video.duration
              );

            };

          video.onerror =
            () => {

              reject(
                new Error(
                  "Unable to read video."
                )
              );

            };

          video.src =
            URL.createObjectURL(
              file
            );

        }
      );


  // ==========================================
  // SELECT MEDIA
  // ==========================================

  const handleMediaChange =
    async (e) => {

      const selectedFiles =
        Array.from(
          e.target.files || []
        );

      if (
        selectedFiles.length === 0
      ) {
        return;
      }


      // Maximum 5 combined files

      if (
        totalMedia +
          selectedFiles.length >
        5
      ) {

        alert(
          "You can upload a maximum of 5 photos and videos combined."
        );

        if (
          fileInputRef.current
        ) {
          fileInputRef.current.value =
            "";
        }

        return;
      }


      try {

        const newImages = [];

        const newVideos = [];


        for (
          const file of selectedFiles
        ) {


          // ====================================
          // IMAGE
          // ====================================

          if (
            file.type.startsWith(
              "image/"
            )
          ) {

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

            continue;
          }


          // ====================================
          // VIDEO
          // ====================================

          if (
            file.type.startsWith(
              "video/"
            )
          ) {

            if (
              file.size >
              10 * 1024 * 1024
            ) {

              alert(
                `${file.name} must be smaller than 10 MB.`
              );

              continue;
            }


            try {

              const duration =
                await getVideoDuration(
                  file
                );

              if (
                duration > 60
              ) {

                alert(
                  `${file.name} must be shorter than 60 seconds.`
                );

                continue;
              }

            } catch (error) {

              alert(
                `Unable to process ${file.name}.`
              );

              continue;
            }


            const base64 =
              await fileToBase64(
                file
              );

            newVideos.push(
              base64
            );

            continue;
          }


          // ====================================
          // INVALID FILE
          // ====================================

          alert(
            `${file.name} is not a supported image or video.`
          );

        }


        if (
          newImages.length > 0
        ) {

          setImages(
            (oldImages) => [
              ...oldImages,
              ...newImages,
            ]
          );

        }


        if (
          newVideos.length > 0
        ) {

          setVideos(
            (oldVideos) => [
              ...oldVideos,
              ...newVideos,
            ]
          );

        }

      } catch (error) {

        console.error(
          "MEDIA ERROR:",
          error
        );

        alert(
          "Unable to process media."
        );

      }


      if (
        fileInputRef.current
      ) {

        fileInputRef.current.value =
          "";

      }

    };


  // ==========================================
  // REMOVE IMAGE
  // ==========================================

  const removeImage =
    (index) => {

      setImages(
        (oldImages) =>
          oldImages.filter(
            (_, imageIndex) =>
              imageIndex !== index
          )
      );

    };


  // ==========================================
  // REMOVE VIDEO
  // ==========================================

  const removeVideo =
    (index) => {

      setVideos(
        (oldVideos) =>
          oldVideos.filter(
            (_, videoIndex) =>
              videoIndex !== index
          )
      );

    };


  // ==========================================
  // OPEN IMAGE EDITOR
  // ==========================================

  const openImageEditor =
    (image, index) => {

      setEditingImage(
        image
      );

      setEditingImageIndex(
        index
      );

      setRotation(0);

      setZoom(1);

      setBrightness(100);

      setContrast(100);

      setGrayscale(0);

    };


  // ==========================================
  // CLOSE IMAGE EDITOR
  // ==========================================

  const closeImageEditor =
    () => {

      setEditingImageIndex(
        null
      );

      setEditingImage("");

      setRotation(0);

      setZoom(1);

      setBrightness(100);

      setContrast(100);

      setGrayscale(0);

    };


  // ==========================================
  // RESET IMAGE EDITOR
  // ==========================================

  const resetImageEditor =
    () => {

      setRotation(0);

      setZoom(1);

      setBrightness(100);

      setContrast(100);

      setGrayscale(0);

    };


  // ==========================================
  // SAVE EDITED IMAGE
  // ==========================================

  const saveEditedImage =
    () => {

      const canvas =
        document.createElement(
          "canvas"
        );

      const context =
        canvas.getContext(
          "2d"
        );

      const image =
        new Image();


      image.onload =
        () => {

          const angle =
            (
              rotation *
              Math.PI
            ) / 180;


          const isSideways =
            Math.abs(
              rotation % 180
            ) === 90;


          if (
            isSideways
          ) {

            canvas.width =
              image.height;

            canvas.height =
              image.width;

          } else {

            canvas.width =
              image.width;

            canvas.height =
              image.height;

          }


          context.save();


          context.filter =
            `
              brightness(${brightness}%)
              contrast(${contrast}%)
              grayscale(${grayscale}%)
            `;


          context.translate(
            canvas.width / 2,
            canvas.height / 2
          );


          context.rotate(
            angle
          );


          context.scale(
            zoom,
            zoom
          );


          context.drawImage(
            image,
            -image.width / 2,
            -image.height / 2
          );


          context.restore();


          const editedImage =
            canvas.toDataURL(
              "image/jpeg",
              0.9
            );


          setImages(
            (oldImages) =>
              oldImages.map(
                (
                  oldImage,
                  index
                ) =>
                  index ===
                  editingImageIndex
                    ? editedImage
                    : oldImage
              )
          );


          closeImageEditor();

        };


      image.src =
        editingImage;

    };


  // ==========================================
  // OPEN VIDEO EDITOR
  // ==========================================

  const openVideoEditor =
    (video, index) => {

      setEditingVideo(
        video
      );

      setEditingVideoIndex(
        index
      );

      setVideoRotation(0);

      setVideoBrightness(100);

      setVideoContrast(100);

      setVideoGrayscale(0);

      setVideoMuted(false);

      setVideoDuration(0);

      setTrimStart(0);

      setTrimEnd(0);

      setVideoPlaying(false);

    };


  // ==========================================
  // CLOSE VIDEO EDITOR
  // ==========================================

  const closeVideoEditor =
    () => {

      if (
        videoEditorRef.current
      ) {

        videoEditorRef.current.pause();

      }


      setEditingVideoIndex(
        null
      );

      setEditingVideo("");

      setVideoRotation(0);

      setVideoBrightness(100);

      setVideoContrast(100);

      setVideoGrayscale(0);

      setVideoMuted(false);

      setVideoDuration(0);

      setTrimStart(0);

      setTrimEnd(0);

      setVideoPlaying(false);

    };


  // ==========================================
  // RESET VIDEO EDITOR
  // ==========================================

  const resetVideoEditor =
    () => {

      if (
        videoEditorRef.current
      ) {

        videoEditorRef.current.pause();

        videoEditorRef.current.currentTime =
          0;

      }


      setVideoRotation(0);

      setVideoBrightness(100);

      setVideoContrast(100);

      setVideoGrayscale(0);

      setVideoMuted(false);

      setTrimStart(0);

      setTrimEnd(
        videoDuration
      );

      setVideoPlaying(false);

    };


  // ==========================================
  // VIDEO METADATA
  // ==========================================

  const handleVideoMetadata =
    (e) => {

      const duration =
        e.currentTarget.duration;

      if (
        Number.isFinite(
          duration
        )
      ) {

        setVideoDuration(
          duration
        );

        setTrimStart(0);

        setTrimEnd(
          duration
        );

      }

    };


  // ==========================================
  // PLAY TRIMMED VIDEO
  // ==========================================

  const playTrimmedVideo =
    () => {

      const video =
        videoEditorRef.current;

      if (
        !video
      ) {
        return;
      }


      if (
        trimEnd <= trimStart
      ) {

        alert(
          "End time must be greater than start time."
        );

        return;
      }


      if (
        video.currentTime <
          trimStart ||
        video.currentTime >=
          trimEnd
      ) {

        video.currentTime =
          trimStart;

      }


      video.play();

      setVideoPlaying(true);

    };


  // ==========================================
  // PAUSE VIDEO
  // ==========================================

  const pauseVideo =
    () => {

      const video =
        videoEditorRef.current;

      if (
        !video
      ) {
        return;
      }

      video.pause();

      setVideoPlaying(false);

    };


  // ==========================================
  // CHECK VIDEO TIME
  // STOP AT TRIM END
  // ==========================================

  const handleVideoTimeUpdate =
    () => {

      const video =
        videoEditorRef.current;

      if (
        !video
      ) {
        return;
      }


      if (
        trimEnd > 0 &&
        video.currentTime >=
          trimEnd
      ) {

        video.pause();

        video.currentTime =
          trimStart;

        setVideoPlaying(false);

      }

    };


  // ==========================================
  // SAVE VIDEO EDITOR
  // ==========================================

  const saveEditedVideo =
    () => {

      if (
        trimEnd <= trimStart
      ) {

        alert(
          "End time must be greater than start time."
        );

        return;
      }


      closeVideoEditor();

    };


  // ==========================================
  // CREATE POST
  // ==========================================

  const createPost =
    async (e) => {

      e.preventDefault();


      if (
        !hasPostContent
      ) {
        return;
      }


      setLoading(true);


      try {

        const response =
          await fetch(
            `${API}/posts`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                content,
                images,
                videos,
              }),
            }
          );


        const data =
          await response.json();


        if (
          !response.ok
        ) {

          throw new Error(
            data.message ||
              "Unable to create post"
          );

        }


        onPostCreated(
          data
        );


        setContent("");

        setImages([]);

        setVideos([]);


        if (
          fileInputRef.current
        ) {

          fileInputRef.current.value =
            "";

        }

      } catch (error) {

        alert(
          error.message ||
            "Unable to create post"
        );

      } finally {

        setLoading(false);

      }

    };


  return (

    <form
      className="create-post"
      onSubmit={createPost}
    >


      {/* ======================================
          MAIN AREA
      ====================================== */}

      <div className="create-post-main">

        <div className="create-post-avatar">

          {currentUser?.profilePicture ? (

            <img
              src={
                currentUser.profilePicture
              }
              alt={
                currentUser.name ||
                "Profile"
              }
            />

          ) : (

            <span>

              {currentUser?.name
                ?.charAt(0)
                ?.toUpperCase() || "U"}

            </span>

          )}

        </div>


        <div className="create-post-input-area">

          <textarea
            value={content}
            onChange={(e) =>
              setContent(
                e.target.value
              )
            }
            placeholder="What's on your mind?"
          />

        </div>

      </div>


      {/* ======================================
          IMAGE PREVIEWS
      ====================================== */}

      {images.length > 0 && (

        <div className="multiple-image-preview">

          {images.map(
            (
              selectedImage,
              index
            ) => (

              <div
                className="multiple-image-item"
                key={index}
              >

                <img
                  src={selectedImage}
                  alt={`Preview ${index + 1}`}
                />


                <button
                  type="button"
                  className="edit-multiple-image"
                  onClick={() =>
                    openImageEditor(
                      selectedImage,
                      index
                    )
                  }
                  title="Edit photo"
                >

                  <FaEdit />

                </button>


                <button
                  type="button"
                  className="remove-multiple-image"
                  onClick={() =>
                    removeImage(
                      index
                    )
                  }
                  title="Remove photo"
                >

                  <FaTimes />

                </button>

              </div>

            )
          )}

        </div>

      )}


      {/* ======================================
          VIDEO PREVIEWS
      ====================================== */}

      {videos.length > 0 && (

        <div className="multiple-video-preview">

          {videos.map(
            (
              selectedVideo,
              index
            ) => (

              <div
                className="multiple-video-item"
                key={index}
              >

                <video
                  src={selectedVideo}
                  controls
                  preload="metadata"
                  playsInline
                />


                <button
                  type="button"
                  className="edit-multiple-video"
                  onClick={() =>
                    openVideoEditor(
                      selectedVideo,
                      index
                    )
                  }
                  title="Edit video"
                >

                  <FaEdit />

                </button>


                <button
                  type="button"
                  className="remove-multiple-video"
                  onClick={() =>
                    removeVideo(
                      index
                    )
                  }
                  title="Remove video"
                >

                  <FaTimes />

                </button>

              </div>

            )
          )}

        </div>

      )}


      {/* ======================================
          HIDDEN MEDIA INPUT
      ====================================== */}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={
          handleMediaChange
        }
        hidden
      />


      {/* ======================================
          BOTTOM AREA
      ====================================== */}

      <div className="create-post-bottom">

        <button
          type="button"
          className="add-photo-text"
          onClick={() =>
            fileInputRef.current?.click()
          }
          disabled={
            totalMedia >= 5
          }
        >

          {totalMedia > 0 ? (

            <FaPlus />

          ) : (

            <FaImage />

          )}

          <span>

            {totalMedia === 0
              ? "Add photos or videos"
              : `Add more (${totalMedia}/5)`}

          </span>

        </button>


        <button
          type="submit"
          disabled={
            loading ||
            !hasPostContent
          }
        >

          {loading
            ? "Posting..."
            : "Post"}

        </button>

      </div>


      {/* ======================================
          IMAGE EDITOR MODAL
      ====================================== */}

      {editingImageIndex !==
        null && (

        <div
          className="media-editor-overlay"
          onClick={
            closeImageEditor
          }
        >

          <div
            className="media-editor-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div
              className="media-editor-header"
            >

              <h3>
                Edit Photo
              </h3>

              <button
                type="button"
                onClick={
                  closeImageEditor
                }
                title="Close editor"
              >

                <FaTimes />

              </button>

            </div>


            <div
              className="image-editor-preview"
            >

              <img
                ref={
                  imageEditorRef
                }
                src={editingImage}
                alt="Edit preview"
                style={{
                  transform:
                    `rotate(${rotation}deg) scale(${zoom})`,

                  filter:
                    `
                      brightness(${brightness}%)
                      contrast(${contrast}%)
                      grayscale(${grayscale}%)
                    `,
                }}
              />

            </div>


            {/* ROTATE */}

            <div className="editor-buttons">

              <button
                type="button"
                onClick={() =>
                  setRotation(
                    (old) =>
                      old - 90
                  )
                }
              >

                <FaChevronLeft />

              </button>


              <button
                type="button"
                onClick={() =>
                  setRotation(
                    (old) =>
                      old + 90
                  )
                }
              >

                <FaChevronRight />

              </button>

            </div>


            {/* ZOOM */}

            <div className="editor-control">

              <label>
                Zoom
              </label>

              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={zoom}
                onChange={(e) =>
                  setZoom(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {zoom.toFixed(1)}x
              </span>

            </div>


            {/* BRIGHTNESS */}

            <div className="editor-control">

              <label>
                Brightness
              </label>

              <input
                type="range"
                min="0"
                max="200"
                value={brightness}
                onChange={(e) =>
                  setBrightness(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {brightness}%
              </span>

            </div>


            {/* CONTRAST */}

            <div className="editor-control">

              <label>
                Contrast
              </label>

              <input
                type="range"
                min="0"
                max="200"
                value={contrast}
                onChange={(e) =>
                  setContrast(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {contrast}%
              </span>

            </div>


            {/* GRAYSCALE */}

            <div className="editor-control">

              <label>
                Grayscale
              </label>

              <input
                type="range"
                min="0"
                max="100"
                value={grayscale}
                onChange={(e) =>
                  setGrayscale(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {grayscale}%
              </span>

            </div>


            <div className="media-editor-actions">

              <button
                type="button"
                className="reset-editor"
                onClick={
                  resetImageEditor
                }
              >

                <FaUndo />

                Reset

              </button>


              <button
                type="button"
                className="save-editor"
                onClick={
                  saveEditedImage
                }
              >

                <FaSave />

                Save Changes

              </button>

            </div>

          </div>

        </div>

      )}


      {/* ======================================
          VIDEO EDITOR MODAL
      ====================================== */}

      {editingVideoIndex !==
        null && (

        <div
          className="media-editor-overlay"
          onClick={
            closeVideoEditor
          }
        >

          <div
            className="media-editor-modal video-editor-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >


            {/* ==================================
                VIDEO EDITOR HEADER
                CLOSE BUTTON INCLUDED HERE
            ================================== */}

            <div className="media-editor-header">

              <h3>
                Edit Video
              </h3>


              <button
                type="button"
                className="close-video-editor"
                onClick={
                  closeVideoEditor
                }
                title="Close editor"
                aria-label="Close video editor"
              >

                <FaTimes />

              </button>

            </div>


            {/* VIDEO PREVIEW */}

            <div className="video-editor-preview">

              <video
                ref={videoEditorRef}
                src={editingVideo}
                muted={videoMuted}
                playsInline
                preload="metadata"
                onLoadedMetadata={
                  handleVideoMetadata
                }
                onTimeUpdate={
                  handleVideoTimeUpdate
                }
                style={{
                  transform:
                    `rotate(${videoRotation}deg)`,

                  filter:
                    `
                      brightness(${videoBrightness}%)
                      contrast(${videoContrast}%)
                      grayscale(${videoGrayscale}%)
                    `,
                }}
              />

            </div>


            {/* VIDEO CONTROLS */}

            <div className="video-editor-buttons">

              <button
                type="button"
                onClick={
                  videoPlaying
                    ? pauseVideo
                    : playTrimmedVideo
                }
              >

                {videoPlaying ? (

                  <FaPause />

                ) : (

                  <FaPlay />

                )}

                {videoPlaying
                  ? "Pause"
                  : "Play"}

              </button>


              <button
                type="button"
                onClick={() =>
                  setVideoMuted(
                    (old) =>
                      !old
                  )
                }
              >

                {videoMuted ? (

                  <FaVolumeMute />

                ) : (

                  <FaVolumeUp />

                )}

                {videoMuted
                  ? "Unmute"
                  : "Mute"}

              </button>


              <button
                type="button"
                onClick={() =>
                  setVideoRotation(
                    (old) =>
                      old + 90
                  )
                }
              >

                <FaEdit />

                Rotate

              </button>

            </div>


            {/* BRIGHTNESS */}

            <div className="editor-control">

              <label>
                Brightness
              </label>

              <input
                type="range"
                min="0"
                max="200"
                value={videoBrightness}
                onChange={(e) =>
                  setVideoBrightness(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {videoBrightness}%
              </span>

            </div>


            {/* CONTRAST */}

            <div className="editor-control">

              <label>
                Contrast
              </label>

              <input
                type="range"
                min="0"
                max="200"
                value={videoContrast}
                onChange={(e) =>
                  setVideoContrast(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {videoContrast}%
              </span>

            </div>


            {/* GRAYSCALE */}

            <div className="editor-control">

              <label>
                Grayscale
              </label>

              <input
                type="range"
                min="0"
                max="100"
                value={videoGrayscale}
                onChange={(e) =>
                  setVideoGrayscale(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {videoGrayscale}%
              </span>

            </div>


            {/* TRIM START */}

            <div className="editor-control trim-control">

              <label>
                Start
              </label>

              <input
                type="range"
                min="0"
                max={
                  Math.max(
                    0,
                    trimEnd - 0.1
                  )
                }
                step="0.1"
                value={trimStart}
                onChange={(e) =>
                  setTrimStart(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {trimStart.toFixed(1)}s
              </span>

            </div>


            {/* TRIM END */}

            <div className="editor-control trim-control">

              <label>
                End
              </label>

              <input
                type="range"
                min={
                  Math.min(
                    videoDuration,
                    trimStart + 0.1
                  )
                }
                max={videoDuration}
                step="0.1"
                value={trimEnd}
                onChange={(e) =>
                  setTrimEnd(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span>
                {trimEnd.toFixed(1)}s
              </span>

            </div>


            {/* SELECTED LENGTH */}

            <div className="trim-duration">

              Selected clip:

              <strong>

                {" "}

                {Math.max(
                  0,
                  trimEnd -
                    trimStart
                ).toFixed(1)}

                s

              </strong>

            </div>


            {/* ACTIONS */}

            <div className="media-editor-actions">

              <button
                type="button"
                className="reset-editor"
                onClick={
                  resetVideoEditor
                }
              >

                <FaUndo />

                Reset

              </button>


              <button
                type="button"
                className="save-editor"
                onClick={
                  saveEditedVideo
                }
              >

                <FaSave />

                Save Changes

              </button>

            </div>

          </div>

        </div>

      )}

    </form>

  );
}

export default CreatePost;