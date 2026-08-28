import {
  useEffect,
  useState,
} from "react";

import "./App.css";

import Auth from "./pages/Auth";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Explore from "./pages/Explore";
import Saved from "./pages/Saved";
import Notifications from "./pages/Notifications";
import Chat from "./pages/Chat";
import Settings from "./pages/Settings";


const API =
  "http://localhost:5000/api";


// ==========================================
// GET PAGE FROM URL
// ==========================================

const getPageFromURL =
  () => {

    const path =
      window.location.pathname;

    const params =
      new URLSearchParams(
        window.location.search
      );


    // ======================================
    // RESET PASSWORD
    // ======================================

    if (
      path === "/reset-password"
    ) {

      return {
        page:
          "reset-password",

        profileId:
          null,

        resetToken:
          params.get("token"),
      };

    }


    // ======================================
    // PROFILE
    // ======================================

    if (
      path === "/profile"
    ) {

      return {
        page:
          "profile",

        profileId:
          params.get("id"),

        resetToken:
          null,
      };

    }


    // ======================================
    // EXPLORE
    // ======================================

    if (
      path === "/explore"
    ) {

      return {
        page:
          "explore",

        profileId:
          null,

        resetToken:
          null,
      };

    }


    // ======================================
    // SAVED
    // ======================================

    if (
      path === "/saved"
    ) {

      return {
        page:
          "saved",

        profileId:
          null,

        resetToken:
          null,
      };

    }


    // ======================================
    // NOTIFICATIONS
    // ======================================

    if (
      path === "/notifications"
    ) {

      return {
        page:
          "notifications",

        profileId:
          null,

        resetToken:
          null,
      };

    }


    // ======================================
    // CHAT
    // ======================================

    if (
      path === "/chat"
    ) {

      return {
        page:
          "chat",

        profileId:
          null,

        resetToken:
          null,
      };

    }


    // ======================================
    // SETTINGS
    // ======================================

    if (
      path === "/settings"
    ) {

      return {
        page:
          "settings",

        profileId:
          null,

        resetToken:
          null,
      };

    }


    // ======================================
    // HOME
    // ======================================

    return {

      page:
        "home",

      profileId:
        null,

      resetToken:
        null,

    };

  };


// ==========================================
// GET URL FOR PAGE
// ==========================================

const getURLForPage =
  (
    page,
    profileId = null
  ) => {

    if (
      page === "profile"
    ) {

      if (profileId) {

        return (
          `/profile?id=${encodeURIComponent(
            profileId
          )}`
        );

      }

      return "/profile";

    }


    if (
      page === "explore"
    ) {

      return "/explore";

    }


    if (
      page === "saved"
    ) {

      return "/saved";

    }


    if (
      page === "notifications"
    ) {

      return "/notifications";

    }


    if (
      page === "chat"
    ) {

      return "/chat";

    }


    if (
      page === "settings"
    ) {

      return "/settings";

    }


    return "/";

  };


// ==========================================
// APP
// ==========================================

function App() {


  // ==========================================
  // INITIAL PAGE FROM URL
  // ==========================================

  const initialNavigation =
    getPageFromURL();


  // ==========================================
  // AUTH STATES
  // ==========================================

  const [
    token,
    setToken,
  ] = useState(
    localStorage.getItem(
      "campusToken"
    )
  );


  const [
    currentUser,
    setCurrentUser,
  ] = useState(
    JSON.parse(
      localStorage.getItem(
        "campusUser"
      ) || "null"
    )
  );


  // ==========================================
  // NAVIGATION STATES
  // ==========================================

  const [
    page,
    setPageState,
  ] = useState(
    initialNavigation.page
  );


  const [
    profileId,
    setProfileId,
  ] = useState(
    initialNavigation.profileId
  );


  const [
    resetToken,
    setResetToken,
  ] = useState(
    initialNavigation.resetToken
  );


  // ==========================================
  // NAVIGATE
  // ==========================================

  const navigate =
    (
      newPage,
      newProfileId = null
    ) => {

      const url =
        getURLForPage(
          newPage,
          newProfileId
        );


      const currentURL =
        window.location.pathname +
        window.location.search;


      if (
        currentURL !== url
      ) {

        window.history.pushState(
          {
            page:
              newPage,

            profileId:
              newProfileId,
          },
          "",
          url
        );

      }


      setPageState(
        newPage
      );


      setProfileId(
        newProfileId
      );


      setResetToken(
        null
      );

    };


  // ==========================================
  // COMPATIBLE setPage
  // ==========================================

  const setPage =
    (newPage) => {

      if (
        newPage === "profile"
      ) {

        navigate(
          "profile",
          profileId ||
          currentUser?._id
        );

        return;

      }


      navigate(
        newPage,
        null
      );

    };


  // ==========================================
  // BROWSER BACK / FORWARD
  // ==========================================

  useEffect(() => {

    const handlePopState =
      () => {

        const navigation =
          getPageFromURL();


        setPageState(
          navigation.page
        );


        setProfileId(
          navigation.profileId
        );


        setResetToken(
          navigation.resetToken
        );

      };


    window.addEventListener(
      "popstate",
      handlePopState
    );


    return () => {

      window.removeEventListener(
        "popstate",
        handlePopState
      );

    };

  }, []);


  // ==========================================
  // INITIAL HISTORY STATE
  // ==========================================

  useEffect(() => {

    const navigation =
      getPageFromURL();


    window.history.replaceState(
      {
        page:
          navigation.page,

        profileId:
          navigation.profileId,

        resetToken:
          navigation.resetToken,
      },
      "",
      window.location.pathname +
      window.location.search
    );

  }, []);


  // ==========================================
  // LOGIN
  // ==========================================

  const login =
    (
      newToken,
      user
    ) => {

      localStorage.setItem(
        "campusToken",
        newToken
      );


      localStorage.setItem(
        "campusUser",
        JSON.stringify(user)
      );


      setToken(
        newToken
      );


      setCurrentUser(
        user
      );


      window.history.replaceState(
        {
          page: "home",
          profileId: null,
          resetToken: null,
        },
        "",
        "/"
      );


      setPageState(
        "home"
      );


      setProfileId(
        null
      );


      setResetToken(
        null
      );

    };


  // ==========================================
  // LOGOUT
  // ==========================================

  const logout =
    () => {

      localStorage.removeItem(
        "campusToken"
      );


      localStorage.removeItem(
        "campusUser"
      );


      setToken(
        null
      );


      setCurrentUser(
        null
      );


      setProfileId(
        null
      );


      setResetToken(
        null
      );


      setPageState(
        "home"
      );


      window.history.replaceState(
        {
          page: "home",
          profileId: null,
          resetToken: null,
        },
        "",
        "/"
      );

    };


  // ==========================================
  // VERIFY LOGGED-IN USER
  // ==========================================

  useEffect(() => {

    if (!token) {
      return;
    }


    // Do not verify session while using
    // a password reset link

    if (
      page === "reset-password"
    ) {
      return;
    }


    const getCurrentUser =
      async () => {

        try {

          const response =
            await fetch(
              `${API}/users/me`,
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
              "Session expired"
            );

          }


          setCurrentUser(
            data
          );


          localStorage.setItem(
            "campusUser",
            JSON.stringify(data)
          );

        } catch (error) {

          console.error(
            "AUTH CHECK ERROR:",
            error
          );


          logout();

        }

      };


    getCurrentUser();

  }, [token, page]);


  // ==========================================
  // RESET PASSWORD PAGE
  //
  // IMPORTANT:
  // This must come BEFORE the login check.
  // ==========================================

  if (
    page === "reset-password"
  ) {

    return (

      <Auth
        onLogin={login}
        resetMode={true}
        resetToken={resetToken}
      />

    );

  }


  // ==========================================
  // NOT LOGGED IN
  // ==========================================

  if (
    !token ||
    !currentUser
  ) {

    return (

      <Auth
        onLogin={login}
      />

    );

  }


  // ==========================================
  // OPEN PROFILE
  // ==========================================

  const openProfile =
    (id) => {

      if (!id) {
        return;
      }


      const userId =
        typeof id === "object"
          ? id._id
          : id;


      if (!userId) {
        return;
      }


      navigate(
        "profile",
        userId
      );

    };


  // ==========================================
  // MAIN APP
  // ==========================================

  return (

    <div className="app">


      {/* ======================================
          HOME
      ====================================== */}

      {page === "home" && (

        <Home
          token={token}
          currentUser={currentUser}
          logout={logout}
          setPage={setPage}
          openProfile={openProfile}
        />

      )}


      {/* ======================================
          PROFILE
      ====================================== */}

      {page === "profile" && (

        <Profile
          token={token}
          currentUser={currentUser}
          profileId={
            profileId ||
            currentUser._id
          }
          setCurrentUser={
            setCurrentUser
          }
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />

      )}


      {/* ======================================
          EXPLORE
      ====================================== */}

      {page === "explore" && (

        <Explore
          token={token}
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />

      )}


      {/* ======================================
          SAVED
      ====================================== */}

      {page === "saved" && (

        <Saved
          token={token}
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />

      )}


      {/* ======================================
          NOTIFICATIONS
      ====================================== */}

      {page === "notifications" && (

        <Notifications
          token={token}
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />

      )}


      {/* ======================================
          CHAT
      ====================================== */}

      {page === "chat" && (

        <Chat
          token={token}
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />

      )}


      {/* ======================================
          SETTINGS
      ====================================== */}

      {page === "settings" && (

        <Settings
          token={token}
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />

      )}

    </div>

  );

}


export default App;