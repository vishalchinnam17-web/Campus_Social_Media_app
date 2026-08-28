import {
  useEffect,
  useState,
} from "react";

const API =
  "http://localhost:5000/api";


function Auth({
  onLogin,
  resetMode = false,
  resetToken: externalResetToken = "",
}) {


  // ==========================================
  // LOGIN / REGISTER
  // ==========================================

  const [
    isLogin,
    setIsLogin,
  ] = useState(true);


  // ==========================================
  // SCREEN STATES
  // ==========================================

  const [
    showForgotPassword,
    setShowForgotPassword,
  ] = useState(false);


  const [
    showResetPassword,
    setShowResetPassword,
  ] = useState(
    resetMode
  );


  // ==========================================
  // FORM STATES
  // ==========================================

  const [
    name,
    setName,
  ] = useState("");


  const [
    username,
    setUsername,
  ] = useState("");


  const [
    email,
    setEmail,
  ] = useState("");


  const [
    password,
    setPassword,
  ] = useState("");


  const [
    forgotEmail,
    setForgotEmail,
  ] = useState("");


  const [
    resetToken,
    setResetToken,
  ] = useState(
    externalResetToken || ""
  );


  const [
    newPassword,
    setNewPassword,
  ] = useState("");


  const [
    confirmNewPassword,
    setConfirmNewPassword,
  ] = useState("");


  // ==========================================
  // LOADING STATES
  // ==========================================

  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    forgotLoading,
    setForgotLoading,
  ] = useState(false);


  const [
    resetLoading,
    setResetLoading,
  ] = useState(false);


  // ==========================================
  // MESSAGE
  // ==========================================

  const [
    message,
    setMessage,
  ] = useState("");


  // ==========================================
  // UPDATE RESET MODE
  // When user clicks reset link from email
  // ==========================================

  useEffect(() => {

    if (
      resetMode
    ) {

      setShowForgotPassword(
        false
      );


      setShowResetPassword(
        true
      );


      setResetToken(
        externalResetToken || ""
      );

    }

  }, [
    resetMode,
    externalResetToken,
  ]);


  // ==========================================
  // LOGIN / REGISTER
  // ==========================================

  const submit =
    async (e) => {

      e.preventDefault();

      setLoading(
        true
      );

      try {

        const endpoint =
          isLogin
            ? "/auth/login"
            : "/auth/register";


        const body =
          isLogin
            ? {
                email,
                password,
              }
            : {
                name,
                username,
                email,
                password,
              };


        const response =
          await fetch(
            `${API}${endpoint}`,
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify(
                  body
                ),
            }
          );


        const data =
          await response.json();


        if (
          !response.ok
        ) {

          throw new Error(
            data.message ||
            "Something went wrong"
          );

        }


        // ======================================
        // REGISTER SUCCESS
        // ======================================

        if (
          !isLogin
        ) {

          alert(
            "Account created successfully. Please login."
          );


          setIsLogin(
            true
          );


          setName("");
          setUsername("");
          setEmail("");
          setPassword("");

          return;

        }


        // ======================================
        // LOGIN SUCCESS
        // ======================================

        if (
          !data.token ||
          !data.user
        ) {

          throw new Error(
            "Login succeeded but token or user data is missing."
          );

        }


        localStorage.setItem(
          "campusToken",
          data.token
        );


        localStorage.setItem(
          "campusUser",
          JSON.stringify(
            data.user
          )
        );


        onLogin(
          data.token,
          data.user
        );

      } catch (error) {

        console.error(
          "AUTH ERROR:",
          error
        );


        alert(
          error.message ||
          "Login failed"
        );

      } finally {

        setLoading(
          false
        );

      }

    };


  // ==========================================
  // REQUEST PASSWORD RESET EMAIL
  // ==========================================

  const handleForgotPassword =
    async (e) => {

      e.preventDefault();

      setMessage("");

      try {

        setForgotLoading(
          true
        );


        const response =
          await fetch(
            `${API}/auth/forgot-password`,
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  email:
                    forgotEmail
                      .trim(),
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
            "Unable to process request"
          );

        }


        setMessage(
          data.message ||
          "If an account exists, a reset link has been sent."
        );

      } catch (error) {

        setMessage(
          error.message ||
          "Something went wrong"
        );

      } finally {

        setForgotLoading(
          false
        );

      }

    };


  // ==========================================
  // RESET PASSWORD USING EMAIL TOKEN
  // ==========================================

  const handleResetPassword =
    async (e) => {

      e.preventDefault();

      setMessage("");


      // ======================================
      // CHECK TOKEN
      // ======================================

      if (
        !resetToken
      ) {

        setMessage(
          "Invalid or missing reset token."
        );

        return;

      }


      // ======================================
      // CHECK PASSWORD MATCH
      // ======================================

      if (
        newPassword !==
        confirmNewPassword
      ) {

        setMessage(
          "Passwords do not match."
        );

        return;

      }


      // ======================================
      // PASSWORD LENGTH
      // ======================================

      if (
        newPassword.length < 6
      ) {

        setMessage(
          "Password must be at least 6 characters."
        );

        return;

      }


      try {

        setResetLoading(
          true
        );


        const response =
          await fetch(
            `${API}/auth/reset-password/${encodeURIComponent(
              resetToken
            )}`,
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  newPassword,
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
            "Unable to reset password"
          );

        }


        alert(
          "Password reset successfully. Please login with your new password."
        );


        // ======================================
        // CLEAR RESET STATE
        // ======================================

        setShowResetPassword(
          false
        );


        setShowForgotPassword(
          false
        );


        setIsLogin(
          true
        );


        setPassword("");


        setNewPassword("");


        setConfirmNewPassword("");


        setResetToken("");


        setMessage("");


        // ======================================
        // REMOVE TOKEN FROM URL
        // ======================================

        window.history.replaceState(
          {},
          "",
          "/"
        );


        window.location.href =
          "/";


      } catch (error) {

        setMessage(
          error.message ||
          "Something went wrong"
        );

      } finally {

        setResetLoading(
          false
        );

      }

    };


  // ==========================================
  // RESET PASSWORD SCREEN
  // ==========================================

  if (
    showResetPassword
  ) {

    return (

      <div className="auth-page">

        <div className="auth-card">

          <h1>
            New Password
          </h1>


          <p>
            Create a new password for your account.
          </p>


          <form
            onSubmit={
              handleResetPassword
            }
          >


            <input
              type="password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(
                  e.target.value
                )
              }
              placeholder="New password"
              minLength="6"
              required
            />


            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) =>
                setConfirmNewPassword(
                  e.target.value
                )
              }
              placeholder="Confirm new password"
              minLength="6"
              required
            />


            <button
              type="submit"
              disabled={
                resetLoading
              }
            >

              {resetLoading
                ? "Resetting..."
                : "Set New Password"}

            </button>

          </form>


          {message && (

            <p className="forgot-password-message">

              {message}

            </p>

          )}


          <p className="switch-auth">

            <button
              type="button"
              onClick={() => {

                window.history.replaceState(
                  {},
                  "",
                  "/"
                );


                window.location.href =
                  "/";

              }}
            >

              ← Back to Login

            </button>

          </p>

        </div>

      </div>

    );

  }


  // ==========================================
  // FORGOT PASSWORD SCREEN
  // ==========================================

  if (
    showForgotPassword
  ) {

    return (

      <div className="auth-page">

        <div className="auth-card">

          <h1>
            Reset Password
          </h1>


          <p>
            Enter your email address and we'll send you a password reset link.
          </p>


          <form
            onSubmit={
              handleForgotPassword
            }
          >


            <input
              type="email"
              value={forgotEmail}
              onChange={(e) =>
                setForgotEmail(
                  e.target.value
                )
              }
              placeholder="Enter your email"
              required
            />


            <button
              type="submit"
              disabled={
                forgotLoading
              }
            >

              {forgotLoading
                ? "Sending..."
                : "Send Reset Link"}

            </button>

          </form>


          {message && (

            <p className="forgot-password-message">

              {message}

            </p>

          )}


          <p className="switch-auth">

            <button
              type="button"
              onClick={() => {

                setShowForgotPassword(
                  false
                );


                setForgotEmail("");


                setMessage("");

              }}
            >

              ← Back to Login

            </button>

          </p>

        </div>

      </div>

    );

  }


  // ==========================================
  // LOGIN / REGISTER SCREEN
  // ==========================================

  return (

    <div className="auth-page">

      <div className="auth-card">

        <h1>
          camPUs
        </h1>


        <p>
          Connect with your campus.
        </p>


        <form
          onSubmit={submit}
        >


          {!isLogin && (

            <>


              <input
                type="text"
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="Full name"
                required
              />


              <input
                type="text"
                value={username}
                onChange={(e) =>
                  setUsername(
                    e.target.value
                  )
                }
                placeholder="Username"
                required
              />


            </>

          )}


          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            placeholder="Email"
            required
          />


          <input
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
            placeholder="Password"
            minLength="6"
            required
          />


          <button
            type="submit"
            disabled={
              loading
            }
          >

            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Create Account"}

          </button>

        </form>


        {/* FORGOT PASSWORD */}

        {isLogin && (

          <button
            type="button"
            className="forgot-password-button"
            onClick={() => {

              setShowForgotPassword(
                true
              );


              setForgotEmail(
                email
              );


              setMessage("");

            }}
          >

            Forgot password?

          </button>

        )}


        {/* LOGIN / REGISTER SWITCH */}

        <p className="switch-auth">

          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}


          <button
            type="button"
            onClick={() => {

              setIsLogin(
                !isLogin
              );


              setMessage("");

            }}
          >

            {isLogin
              ? " Register"
              : " Login"}

          </button>

        </p>

      </div>

    </div>

  );

}


export default Auth;