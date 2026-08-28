import {
  useEffect,
  useState,
} from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PostCard from "../components/PostCard";

const API =
  "http://localhost:5000/api";

function Saved({
  token,
  currentUser,
  setPage,
  openProfile,
  logout,
}) {
  const [
    posts,
    setPosts,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  // ==========================================
  // LOAD SAVED POSTS
  // ==========================================

  const loadSaved =
    async () => {
      try {
        setLoading(true);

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

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to load saved posts"
          );
        }

        setPosts(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {
        console.error(
          "Error loading saved posts:",
          error
        );

        alert(
          error.message ||
          "Failed to load saved posts"
        );

        setPosts([]);

      } finally {
        setLoading(false);
      }
    };


  // ==========================================
  // LOAD SAVED POSTS
  // ==========================================

  useEffect(() => {
    loadSaved();
  }, [token]);


  // ==========================================
  // UPDATE POST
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


  // ==========================================
  // DELETE POST
  // ==========================================

  const deletePost =
    (postId) => {
      setPosts(
        (oldPosts) =>
          oldPosts.filter(
            (post) =>
              post._id !==
              postId
          )
      );
    };


  // ==========================================
  // PAGE
  // ==========================================

  return (
    <>
      <Navbar
        currentUser={
          currentUser
        }
        setPage={
          setPage
        }
        openProfile={
          openProfile
        }
        token={
          token
        }
      />

      <main className="main-layout">

        {/* ==================================
            LEFT SIDEBAR
        ================================== */}

        <Sidebar
          currentUser={
            currentUser
          }
          setPage={
            setPage
          }
          openProfile={
            openProfile
          }
          logout={
            logout ||
            (() => {
              localStorage.clear();

              window.location.reload();
            })
          }
        />


        {/* ==================================
            SAVED POSTS CONTENT
        ================================== */}

        <section className="page-content saved-page">

          <div className="saved-page-header">

            <div>

              <h2>
                Saved Posts
              </h2>

              <p>
                Posts you saved for later.
              </p>

            </div>

          </div>


          {/* ==============================
              LOADING
          ============================== */}

          {loading && (

            <div className="feed-loading">

              <p>
                Loading saved posts...
              </p>

            </div>

          )}


          {/* ==============================
              EMPTY STATE
          ============================== */}

          {!loading &&
            posts.length === 0 && (

              <div className="feed-empty">

                <h3>
                  No saved posts yet
                </h3>

                <p>
                  Save posts you want to
                  view later.
                </p>

                <button
                  type="button"
                  className="discover-button"
                  onClick={() =>
                    setPage(
                      "home"
                    )
                  }
                >
                  Go to Home
                </button>

              </div>

            )}


          {/* ==============================
              SAVED POSTS
          ============================== */}

          {!loading &&
            posts.map(
              (post) => (

                <div
                  key={
                    post._id
                  }
                  className="saved-post-wrapper"
                >

                  <PostCard
                    post={
                      post
                    }
                    token={
                      token
                    }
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

export default Saved;