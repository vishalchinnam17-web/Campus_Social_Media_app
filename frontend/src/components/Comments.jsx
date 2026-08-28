import {
  useState,
} from "react";

import {
  FaTrash,
  FaEdit,
  FaCheck,
  FaTimes,
} from "react-icons/fa";

const API =
  "http://localhost:5000/api";

function Comments({
  post,
  token,
  currentUser,
  onPostUpdate,
}) {
  const [text, setText] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [
    editingCommentId,
    setEditingCommentId,
  ] = useState(null);

  const [
    editingText,
    setEditingText,
  ] = useState("");

  const [
    editingLoading,
    setEditingLoading,
  ] = useState(false);


  // ==========================================
  // ADD COMMENT
  // ==========================================

  const addComment =
    async (e) => {
      e.preventDefault();

      if (!text.trim()) {
        return;
      }

      setLoading(true);

      try {
        const response =
          await fetch(
            `${API}/posts/${post._id}/comment`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                text,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to add comment"
          );
        }

        onPostUpdate(data);

        setText("");

      } catch (error) {
        alert(
          error.message ||
          "Unable to add comment"
        );
      } finally {
        setLoading(false);
      }
    };


  // ==========================================
  // DELETE COMMENT
  // ==========================================

  const deleteComment =
    async (commentId) => {
      const confirmed =
        window.confirm(
          "Delete this comment?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `${API}/posts/${post._id}/comment/${commentId}`,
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
            "Unable to delete comment"
          );
        }

        onPostUpdate(data);

      } catch (error) {
        alert(
          error.message ||
          "Unable to delete comment"
        );
      }
    };


  // ==========================================
  // START EDITING COMMENT
  // ==========================================

  const startEditing =
    (comment) => {
      setEditingCommentId(
        comment._id
      );

      setEditingText(
        comment.text
      );
    };


  // ==========================================
  // CANCEL EDITING
  // ==========================================

  const cancelEditing =
    () => {
      setEditingCommentId(null);

      setEditingText("");
    };


  // ==========================================
  // SAVE EDITED COMMENT
  // ==========================================

  const saveEditedComment =
    async (commentId) => {
      if (!editingText.trim()) {
        return;
      }

      setEditingLoading(true);

      try {
        const response =
          await fetch(
            `${API}/posts/${post._id}/comment/${commentId}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                text:
                  editingText.trim(),
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Unable to edit comment"
          );
        }

        onPostUpdate(data);

        setEditingCommentId(null);

        setEditingText("");

      } catch (error) {
        alert(
          error.message ||
          "Unable to edit comment"
        );
      } finally {
        setEditingLoading(false);
      }
    };


  return (
    <div className="comments-section">

      {/* COMMENTS */}

      {post.comments?.map(
        (comment) => {

          const commentUserId =
            typeof comment.user ===
            "object"
              ? comment.user._id
              : comment.user;

          const isOwner =
            commentUserId ===
            currentUser?._id;

          const isEditing =
            editingCommentId ===
            comment._id;

          return (
            <div
              className="comment"
              key={comment._id}
            >

              <div>

                <strong>
                  {comment.name}
                </strong>

                <span>
                  @
                  {comment.username}
                </span>

              </div>


              {/* NORMAL COMMENT TEXT */}

              {!isEditing && (

                <p>
                  {comment.text}
                </p>

              )}


              {/* EDIT COMMENT INPUT */}

              {isEditing && (

                <div className="edit-comment-area">

                  <input
                    value={editingText}
                    onChange={(e) =>
                      setEditingText(
                        e.target.value
                      )
                    }
                    autoFocus
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter"
                      ) {
                        saveEditedComment(
                          comment._id
                        );
                      }

                      if (
                        e.key === "Escape"
                      ) {
                        cancelEditing();
                      }
                    }}
                  />

                  <button
                    type="button"
                    className="save-comment-edit"
                    onClick={() =>
                      saveEditedComment(
                        comment._id
                      )
                    }
                    disabled={
                      editingLoading ||
                      !editingText.trim()
                    }
                    title="Save comment"
                  >
                    <FaCheck />
                  </button>


                  <button
                    type="button"
                    className="cancel-comment-edit"
                    onClick={
                      cancelEditing
                    }
                    disabled={
                      editingLoading
                    }
                    title="Cancel"
                  >
                    <FaTimes />
                  </button>

                </div>

              )}


              {/* EDIT AND DELETE BUTTONS */}

              {isOwner &&
                !isEditing && (

                <div className="comment-actions">

                  <button
                    type="button"
                    className="edit-comment"
                    onClick={() =>
                      startEditing(
                        comment
                      )
                    }
                    title="Edit comment"
                  >
                    <FaEdit />
                  </button>


                  <button
                    type="button"
                    className="delete-comment"
                    onClick={() =>
                      deleteComment(
                        comment._id
                      )
                    }
                    title="Delete comment"
                  >
                    <FaTrash />
                  </button>

                </div>

              )}

            </div>
          );
        }
      )}


      {/* ADD COMMENT */}

      <form
        className="comment-input"
        onSubmit={addComment}
      >

        <input
          value={text}
          onChange={(e) =>
            setText(
              e.target.value
            )
          }
          placeholder="Add a comment..."
        />


        <button
          type="submit"
          disabled={
            loading ||
            !text.trim()
          }
        >
          {loading
            ? "Sending..."
            : "Send"}
        </button>

      </form>

    </div>
  );
}

export default Comments;