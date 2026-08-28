import {
  useEffect,
  useState,
} from "react";

import {
  FaBell,
  FaHome,
  FaSearch,
} from "react-icons/fa";

const API =
  "http://localhost:5000/api";

function Navbar({
  currentUser,
  setPage,
  openProfile,
  token,
}) {
  const [
    unreadCount,
    setUnreadCount,
  ] = useState(0);

  // ==========================================
  // LOAD UNREAD NOTIFICATION COUNT
  // ==========================================

  const loadUnreadCount =
    async () => {
      try {
        const response =
          await fetch(
            `${API}/notifications/unread-count`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        if (!response.ok) {
          return;
        }

        const data =
          await response.json();

        setUnreadCount(
          data.count || 0
        );

      } catch (error) {
        console.error(
          "UNREAD COUNT ERROR:",
          error
        );
      }
    };

  // ==========================================
  // LOAD NOTIFICATIONS + AUTO REFRESH
  // ==========================================

  useEffect(() => {
    if (!token) {
      return;
    }

    // Load immediately

    loadUnreadCount();

    // Check for new notifications
    // every 10 seconds

    const interval =
      setInterval(
        loadUnreadCount,
        10000
      );

    // Stop interval when Navbar unmounts

    return () => {
      clearInterval(
        interval
      );
    };

  }, [token]);

  // ==========================================
  // OPEN NOTIFICATIONS
  // ==========================================

  const openNotifications =
    () => {
      setPage(
        "notifications"
      );

      // Hide badge immediately

      setUnreadCount(0);
    };

  return (
    <header className="navbar">

      {/* LOGO */}

      <div
        className="logo"
        onClick={() =>
          setPage("home")
        }
      >
        camPUs
      </div>

      <div className="nav-actions">

        {/* HOME */}

        <button
          onClick={() =>
            setPage("home")
          }
          title="Home"
        >
          <FaHome />
        </button>

        {/* EXPLORE */}

        <button
          onClick={() =>
            setPage("explore")
          }
          title="Explore"
        >
          <FaSearch />
        </button>

        {/* NOTIFICATIONS */}

        <button
          className="notification-button"
          onClick={
            openNotifications
          }
          title="Notifications"
        >
          <FaBell />

          {unreadCount > 0 && (
            <span className="notification-badge">

              {unreadCount > 9
                ? "9+"
                : unreadCount}

            </span>
          )}
        </button>

        {/* PROFILE */}

        <div
          className="navbar-avatar"
          onClick={() => {
            if (currentUser?._id) {
              openProfile(
                currentUser._id
              );
            }
          }}
        >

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

            currentUser?.name
              ?.charAt(0)
              .toUpperCase() ||
            "U"

          )}

        </div>

      </div>

    </header>
  );
}

export default Navbar;