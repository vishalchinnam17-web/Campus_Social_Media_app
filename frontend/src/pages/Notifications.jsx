import {
  useEffect,
  useState,
} from "react";

import {
  FaHeart,
  FaComment,
  FaUserPlus,
  FaBell,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const API =
  "http://localhost:5000/api";


function Notifications({
  token,
  currentUser,
  setPage,
  openProfile,
  logout,
}) {

  // ==========================================
  // STATES
  // ==========================================

  const [
    notifications,
    setNotifications,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");


  // ==========================================
  // LOAD NOTIFICATIONS
  // ==========================================

  useEffect(() => {

    const loadNotifications =
      async () => {

        try {

          setLoading(true);
          setError("");

          const response =
            await fetch(
              `${API}/notifications`,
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
              "Failed to load notifications"
            );
          }

          if (!Array.isArray(data)) {

            throw new Error(
              "Notifications response is invalid"
            );
          }


          // ====================================
          // SAVE NOTIFICATIONS
          // ====================================

          setNotifications(data);


          // ====================================
          // MARK AS READ
          // ====================================

          await fetch(
            `${API}/notifications/read`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        } catch (error) {

          console.error(
            "NOTIFICATION ERROR:",
            error
          );

          setError(
            error.message ||
            "Unable to load notifications"
          );

        } finally {

          setLoading(false);

        }

      };


    if (token) {

      loadNotifications();

    }

  }, [token]);


  // ==========================================
  // GET NOTIFICATION MESSAGE
  // ==========================================

  const getMessage =
    (notification) => {

      const name =
        notification.sender?.name ||
        "Someone";

      if (
        notification.type ===
        "like"
      ) {

        return (
          <>
            <strong>
              {name}
            </strong>
            {" liked your post"}
          </>
        );
      }

      if (
        notification.type ===
        "comment"
      ) {

        return (
          <>
            <strong>
              {name}
            </strong>
            {" commented on your post"}
          </>
        );
      }

      if (
        notification.type ===
        "follow"
      ) {

        return (
          <>
            <strong>
              {name}
            </strong>
            {" started following you"}
          </>
        );
      }

      return "New notification";
    };


  // ==========================================
  // GET NOTIFICATION ICON
  // ==========================================

  const getNotificationIcon =
    (type) => {

      if (type === "like") {

        return <FaHeart />;

      }

      if (type === "comment") {

        return <FaComment />;

      }

      if (type === "follow") {

        return <FaUserPlus />;

      }

      return <FaBell />;

    };


  // ==========================================
  // GET RELATIVE TIME
  // ==========================================

  const getRelativeTime =
    (date) => {

      if (!date) {

        return "";

      }

      const now =
        new Date();

      const notificationDate =
        new Date(date);

      const difference =
        now - notificationDate;

      const seconds =
        Math.floor(
          difference / 1000
        );


      if (seconds < 60) {

        return "Just now";

      }


      const minutes =
        Math.floor(
          seconds / 60
        );


      if (minutes < 60) {

        return `${minutes}m ago`;

      }


      const hours =
        Math.floor(
          minutes / 60
        );


      if (hours < 24) {

        return `${hours}h ago`;

      }


      const days =
        Math.floor(
          hours / 24
        );


      if (days === 1) {

        return "Yesterday";

      }


      if (days < 7) {

        return `${days}d ago`;

      }


      const weeks =
        Math.floor(
          days / 7
        );


      if (weeks < 4) {

        return `${weeks}w ago`;

      }


      return notificationDate
        .toLocaleDateString();

    };


  // ==========================================
  // OPEN SENDER PROFILE
  // ==========================================

  const handleNotificationClick =
    (notification) => {

      if (
        notification.sender?._id
      ) {

        openProfile(
          notification.sender._id
        );

      }

    };


  // ==========================================
  // GET USER INITIAL
  // ==========================================

  const getUserInitial =
    (notification) =>
      notification.sender?.name
        ?.charAt(0)
        ?.toUpperCase() ||
      "?";


  // ==========================================
  // RENDER
  // ==========================================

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
          openProfile={openProfile}
          logout={logout}
        />


        {/* ======================================
            NOTIFICATION PAGE
        ====================================== */}

        <section className="campus-notify-page">


          {/* HEADER */}

          <div className="campus-notify-header">

            <div>

              <h2>
                Notifications
              </h2>

              <p>
                Stay updated with your activity
              </p>

            </div>


            {!loading &&
              notifications.length > 0 && (

                <span className="campus-notify-count">

                  {notifications.length}

                </span>

              )}

          </div>


          {/* LOADING */}

          {loading && (

            <div className="campus-notify-loading">

              Loading notifications...

            </div>

          )}


          {/* ERROR */}

          {!loading &&
            error && (

              <div className="campus-notify-error">

                Error: {error}

              </div>

            )}


          {/* EMPTY STATE */}

          {!loading &&
            !error &&
            notifications.length === 0 && (

              <div className="campus-notify-empty">

                <div className="campus-notify-empty-icon">

                  🔔

                </div>

                <h3>
                  No notifications yet
                </h3>

                <p>
                  When someone likes or comments
                  on your posts, or follows you,
                  you'll see it here.
                </p>

              </div>

            )}


          {/* ======================================
              NOTIFICATION LIST
          ====================================== */}

          {!loading &&
            !error &&
            notifications.length > 0 && (

              <div className="campus-notify-list">

                {notifications.map(
                  (notification) => (

                    <button
                      key={
                        notification._id
                      }
                      type="button"
                      className={`
                        campus-notify-item
                        ${
                          !notification.isRead
                            ? "campus-notify-unread"
                            : ""
                        }
                      `}
                      onClick={() =>
                        handleNotificationClick(
                          notification
                        )
                      }
                    >


                      {/* AVATAR */}

                      <div className="campus-notify-avatar">

                        {notification.sender
                          ?.profilePicture ? (

                          <img
                            src={
                              notification.sender
                                .profilePicture
                            }
                            alt={
                              notification.sender
                                ?.name ||
                              "User"
                            }
                          />

                        ) : (

                          <span>

                            {getUserInitial(
                              notification
                            )}

                          </span>

                        )}

                      </div>


                      {/* CONTENT */}

                      <div className="campus-notify-body">

                        <div className="campus-notify-message">

                          {getMessage(
                            notification
                          )}

                        </div>


                        <span className="campus-notify-time">

                          {getRelativeTime(
                            notification.createdAt
                          )}

                        </span>

                      </div>


                      {/* TYPE ICON */}

                      <div
                        className={`
                          campus-notify-icon
                          campus-notify-icon-${notification.type}
                        `}
                      >

                        {getNotificationIcon(
                          notification.type
                        )}

                      </div>


                      {/* UNREAD DOT */}

                      {!notification.isRead && (

                        <span className="campus-notify-dot" />

                      )}

                    </button>

                  )
                )}

              </div>

            )}

        </section>

      </main>

    </>
  );
}


export default Notifications;