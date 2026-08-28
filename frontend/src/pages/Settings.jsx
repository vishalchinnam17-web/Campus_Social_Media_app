import {
  useEffect,
  useState,
} from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  FaArrowLeft,
  FaCheck,
  FaDesktop,
  FaMoon,
  FaSun,
  FaUserCog,
  FaKey,
  FaSignOutAlt,
  FaTimes,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";


function Settings({
  currentUser,
  setPage,
  openProfile,
  logout,
}) {


  // ==========================================
  // THEME
  // ==========================================

  const [
    theme,
    setTheme,
  ] = useState(
    localStorage.getItem(
      "campusTheme"
    ) || "light"
  );


  // ==========================================
  // CHANGE PASSWORD MODAL
  // ==========================================

  const [
    showPasswordModal,
    setShowPasswordModal,
  ] = useState(false);


  const [
    currentPassword,
    setCurrentPassword,
  ] = useState("");


  const [
    newPassword,
    setNewPassword,
  ] = useState("");


  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");


  const [
    passwordMessage,
    setPasswordMessage,
  ] = useState("");


  const [
    passwordError,
    setPasswordError,
  ] = useState("");


  const [
    changingPassword,
    setChangingPassword,
  ] = useState(false);


  // ==========================================
  // PASSWORD VISIBILITY
  // ==========================================

  const [
    showCurrentPassword,
    setShowCurrentPassword,
  ] = useState(false);


  const [
    showNewPassword,
    setShowNewPassword,
  ] = useState(false);


  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);


  // ==========================================
  // APPLY THEME
  // ==========================================

  useEffect(() => {

    if (theme === "system") {

      const systemTheme =
        window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches
          ? "dark"
          : "light";


      document.documentElement.setAttribute(
        "data-theme",
        systemTheme
      );

    } else {

      document.documentElement.setAttribute(
        "data-theme",
        theme
      );

    }


    localStorage.setItem(
      "campusTheme",
      theme
    );

  }, [theme]);


  // ==========================================
  // OPEN CHANGE PASSWORD
  // ==========================================

  const openChangePassword = () => {

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setPasswordMessage("");
    setPasswordError("");

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);

    setShowPasswordModal(true);

  };


  // ==========================================
  // CLOSE CHANGE PASSWORD
  // ==========================================

  const closeChangePassword = () => {

    if (changingPassword) {
      return;
    }

    setShowPasswordModal(false);

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setPasswordMessage("");
    setPasswordError("");

  };


  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const handleChangePassword =
    async (event) => {

      event.preventDefault();


      setPasswordMessage("");
      setPasswordError("");


      // ======================================
      // VALIDATE FIELDS
      // ======================================

      if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword
      ) {

        setPasswordError(
          "Please fill in all password fields."
        );

        return;

      }


      // ======================================
      // PASSWORD LENGTH
      // ======================================

      if (
        newPassword.length < 6
      ) {

        setPasswordError(
          "New password must be at least 6 characters."
        );

        return;

      }


      // ======================================
      // CONFIRM PASSWORD
      // ======================================

      if (
        newPassword !==
        confirmPassword
      ) {

        setPasswordError(
          "New password and confirmation password do not match."
        );

        return;

      }


      try {

        setChangingPassword(true);


        // ====================================
        // GET LOGIN TOKEN
        // ====================================

        const tokenKeys = [
          "token",
          "authToken",
          "campusToken",
          "jwt",
          "accessToken",
        ];


        let token = null;


        // Find the first available token

        for (
          const key of tokenKeys
        ) {

          const savedToken =
            localStorage.getItem(
              key
            );


          if (savedToken) {

            token =
              savedToken;

            console.log(
              "Using authentication token from:",
              key
            );

            break;

          }

        }


        // ====================================
        // TOKEN NOT FOUND
        // ====================================

        if (!token) {

          console.log(
            "No authentication token found."
          );

          console.log(
            "Available localStorage keys:",
            Object.keys(
              localStorage
            )
          );


          setPasswordError(
            "Authentication token was not found. Please log out and log in again."
          );

          setChangingPassword(false);

          return;

        }


        // ====================================
        // API REQUEST
        // ====================================

        const response =
          await fetch(
            "http://localhost:5000/api/auth/change-password",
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

                  currentPassword,

                  newPassword,

                }),

            }
          );


        const data =
          await response.json();


        // ====================================
        // HANDLE ERROR
        // ====================================

        if (!response.ok) {

          setPasswordError(

            data.message ||
            "Unable to change password."

          );

          setChangingPassword(false);

          return;

        }


        // ====================================
        // SUCCESS
        // ====================================

        setPasswordMessage(

          data.message ||
          "Password changed successfully!"

        );


        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");


        setChangingPassword(false);


        // ====================================
        // CLOSE POPUP AFTER SUCCESS
        // ====================================

        setTimeout(() => {

          setShowPasswordModal(
            false
          );

          setPasswordMessage("");
          setPasswordError("");

        }, 1500);


      } catch (error) {

        console.error(
          "CHANGE PASSWORD ERROR:",
          error
        );


        setPasswordError(
          "Cannot connect to the server. Please make sure the backend is running."
        );

        setChangingPassword(false);

      }

    };


  return (

    <>

      {/* ======================================
          NAVBAR
      ====================================== */}

      <Navbar
        currentUser={currentUser}
        setPage={setPage}
        openProfile={openProfile}
      />


      <main className="main-layout">


        {/* ======================================
            LEFT SIDEBAR
        ====================================== */}

        <Sidebar
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={logout}
        />


        {/* ======================================
            SETTINGS CONTENT
        ====================================== */}

        <section className="page-content settings-page">


          {/* HEADER */}

          <div className="settings-header">

            <button
              type="button"
              className="settings-back-button"
              onClick={() =>
                setPage("home")
              }
            >
              <FaArrowLeft />
            </button>


            <div>

              <h2>
                Settings
              </h2>

              <p>
                Manage your account
                and preferences.
              </p>

            </div>

          </div>


          {/* ==================================
              GENERAL
          ================================== */}

          <div className="settings-section">

            <h3>
              General
            </h3>


            <div className="settings-card">


              <div className="settings-row-title">

                <div className="settings-icon">
                  <FaSun />
                </div>


                <div>

                  <h4>
                    Appearance
                  </h4>

                  <p>
                    Choose how camPUs looks.
                  </p>

                </div>

              </div>


              <div className="theme-options">


                {/* LIGHT */}

                <button
                  type="button"
                  className={
                    theme === "light"
                      ? "theme-option active"
                      : "theme-option"
                  }
                  onClick={() =>
                    setTheme("light")
                  }
                >

                  <FaSun />

                  <span>
                    Light
                  </span>

                  {theme === "light" && (
                    <FaCheck />
                  )}

                </button>


                {/* DARK */}

                <button
                  type="button"
                  className={
                    theme === "dark"
                      ? "theme-option active"
                      : "theme-option"
                  }
                  onClick={() =>
                    setTheme("dark")
                  }
                >

                  <FaMoon />

                  <span>
                    Dark
                  </span>

                  {theme === "dark" && (
                    <FaCheck />
                  )}

                </button>


                {/* SYSTEM */}

                <button
                  type="button"
                  className={
                    theme === "system"
                      ? "theme-option active"
                      : "theme-option"
                  }
                  onClick={() =>
                    setTheme("system")
                  }
                >

                  <FaDesktop />

                  <span>
                    System
                  </span>

                  {theme === "system" && (
                    <FaCheck />
                  )}

                </button>


              </div>

            </div>

          </div>


          {/* ==================================
              ACCOUNT
          ================================== */}

          <div className="settings-section">

            <h3>
              Account
            </h3>


            {/* MANAGE ACCOUNT */}

            <button
              type="button"
              className="settings-action-card"
              onClick={() =>
                openProfile(
                  currentUser?._id
                )
              }
            >

              <div className="settings-action-left">

                <div className="settings-icon">
                  <FaUserCog />
                </div>


                <div>

                  <h4>
                    Manage account
                  </h4>

                  <p>
                    Edit your profile,
                    username and account details.
                  </p>

                </div>

              </div>


              <span className="settings-arrow">
                ›
              </span>

            </button>


            {/* CHANGE PASSWORD */}

            <button
              type="button"
              className="settings-action-card"
              onClick={
                openChangePassword
              }
            >

              <div className="settings-action-left">

                <div className="settings-icon">
                  <FaKey />
                </div>


                <div>

                  <h4>
                    Change password
                  </h4>

                  <p>
                    Update your account password.
                  </p>

                </div>

              </div>


              <span className="settings-arrow">
                ›
              </span>

            </button>


          </div>


          {/* ==================================
              SESSION
          ================================== */}

          <div className="settings-section">

            <h3>
              Session
            </h3>


            <button
              type="button"
              className="
                settings-action-card
                settings-logout-card
              "
              onClick={logout}
            >

              <div className="settings-action-left">

                <div className="settings-icon">
                  <FaSignOutAlt />
                </div>


                <div>

                  <h4>
                    Log out
                  </h4>

                  <p>
                    Sign out from your
                    camPUs account.
                  </p>

                </div>

              </div>


              <span className="settings-arrow">
                ›
              </span>

            </button>


          </div>


        </section>

      </main>


      {/* ======================================
          CHANGE PASSWORD MODAL
      ====================================== */}

      {showPasswordModal && (

        <div
          className="password-modal-overlay"
          onClick={
            closeChangePassword
          }
        >

          <div
            className="password-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >


            {/* HEADER */}

            <div className="password-modal-header">

              <div>

                <h2>
                  Change password
                </h2>

                <p>
                  Enter your current password
                  and choose a new one.
                </p>

              </div>


              <button
                type="button"
                className="password-close-button"
                onClick={
                  closeChangePassword
                }
              >
                <FaTimes />
              </button>

            </div>


            <form
              onSubmit={
                handleChangePassword
              }
            >


              {/* CURRENT PASSWORD */}

              <div className="password-form-group">

                <label>
                  Current password
                </label>

                <div className="password-input-wrapper">

                  <input
                    type={
                      showCurrentPassword
                        ? "text"
                        : "password"
                    }
                    value={
                      currentPassword
                    }
                    onChange={(event) =>
                      setCurrentPassword(
                        event.target.value
                      )
                    }
                    placeholder={
                      "Enter current password"
                    }
                    autoComplete={
                      "current-password"
                    }
                  />

                  <button
                    type="button"
                    className="password-eye-button"
                    onClick={() =>
                      setShowCurrentPassword(
                        !showCurrentPassword
                      )
                    }
                  >

                    {showCurrentPassword
                      ? <FaEyeSlash />
                      : <FaEye />}

                  </button>

                </div>

              </div>


              {/* NEW PASSWORD */}

              <div className="password-form-group">

                <label>
                  New password
                </label>

                <div className="password-input-wrapper">

                  <input
                    type={
                      showNewPassword
                        ? "text"
                        : "password"
                    }
                    value={
                      newPassword
                    }
                    onChange={(event) =>
                      setNewPassword(
                        event.target.value
                      )
                    }
                    placeholder={
                      "At least 6 characters"
                    }
                    autoComplete={
                      "new-password"
                    }
                  />

                  <button
                    type="button"
                    className="password-eye-button"
                    onClick={() =>
                      setShowNewPassword(
                        !showNewPassword
                      )
                    }
                  >

                    {showNewPassword
                      ? <FaEyeSlash />
                      : <FaEye />}

                  </button>

                </div>

              </div>


              {/* CONFIRM PASSWORD */}

              <div className="password-form-group">

                <label>
                  Confirm new password
                </label>

                <div className="password-input-wrapper">

                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={
                      confirmPassword
                    }
                    onChange={(event) =>
                      setConfirmPassword(
                        event.target.value
                      )
                    }
                    placeholder={
                      "Enter new password again"
                    }
                    autoComplete={
                      "new-password"
                    }
                  />

                  <button
                    type="button"
                    className="password-eye-button"
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                  >

                    {showConfirmPassword
                      ? <FaEyeSlash />
                      : <FaEye />}

                  </button>

                </div>

              </div>


              {/* ERROR */}

              {passwordError && (

                <div className="password-error">
                  {passwordError}
                </div>

              )}


              {/* SUCCESS */}

              {passwordMessage && (

                <div className="password-success">

                  <FaCheck />

                  {passwordMessage}

                </div>

              )}


              {/* BUTTONS */}

              <div className="password-modal-actions">

                <button
                  type="button"
                  className="password-cancel-button"
                  onClick={
                    closeChangePassword
                  }
                  disabled={
                    changingPassword
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="password-submit-button"
                  disabled={
                    changingPassword
                  }
                >

                  {changingPassword
                    ? "Changing..."
                    : "Change password"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </>

  );

}


export default Settings;