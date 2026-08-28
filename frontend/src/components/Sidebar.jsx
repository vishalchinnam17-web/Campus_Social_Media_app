import {
  FaHome,
  FaCompass,
  FaComments,
  FaUser,
  FaBookmark,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";


function Sidebar({
  currentUser,
  setPage,
  logout,
  openProfile,
}) {

  return (

    <aside className="sidebar">


      {/* ======================================
          USER PROFILE
      ====================================== */}

      <div
        className="sidebar-user"
        onClick={() => {

          if (openProfile) {
            openProfile(
              currentUser?._id
            );
          } else {
            setPage("profile");
          }

        }}
      >

        <div className="small-avatar">

          {currentUser?.profilePicture ? (

            <img
              src={
                currentUser.profilePicture
              }
              alt={
                currentUser?.name ||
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


        <div>

          <strong>

            {currentUser?.name ||
              "User"}

          </strong>


          <p>

            @
            {currentUser?.username ||
              "username"}

          </p>

        </div>

      </div>


      {/* ======================================
          NAVIGATION
      ====================================== */}

      <nav className="sidebar-menu">


        {/* HOME */}

        <button
          type="button"
          className="menu-button"
          onClick={() =>
            setPage("home")
          }
        >

          <FaHome />

          <span>
            Home
          </span>

        </button>


        {/* EXPLORE */}

        <button
          type="button"
          className="menu-button"
          onClick={() =>
            setPage("explore")
          }
        >

          <FaCompass />

          <span>
            Explore
          </span>

        </button>


        {/* CHAT */}

        <button
          type="button"
          className="menu-button"
          onClick={() =>
            setPage("chat")
          }
        >

          <FaComments />

          <span>
            Chat
          </span>

        </button>


        {/* PROFILE */}

        <button
          type="button"
          className="menu-button"
          onClick={() => {

            if (openProfile) {

              openProfile(
                currentUser?._id
              );

            } else {

              setPage(
                "profile"
              );

            }

          }}
        >

          <FaUser />

          <span>
            Profile
          </span>

        </button>


        {/* SAVED */}

        <button
          type="button"
          className="menu-button"
          onClick={() =>
            setPage("saved")
          }
        >

          <FaBookmark />

          <span>
            Saved
          </span>

        </button>


        {/* SETTINGS */}

        <button
          type="button"
          className="menu-button settings-menu-button"
          onClick={() =>
            setPage("settings")
          }
        >

          <FaCog />

          <span>
            Settings
          </span>

        </button>


        {/* LOGOUT */}

        <button
          type="button"
          className="
            menu-button
            logout-button
          "
          onClick={logout}
        >

          <FaSignOutAlt />

          <span>
            Logout
          </span>

        </button>


      </nav>

    </aside>

  );
}


export default Sidebar;