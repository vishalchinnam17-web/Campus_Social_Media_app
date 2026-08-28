const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // ==========================================
    // GET AUTHORIZATION HEADER
    // ==========================================

    const authHeader = req.headers.authorization;


    // ==========================================
    // CHECK AUTHORIZATION HEADER
    // Expected:
    // Authorization: Bearer <token>
    // ==========================================

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }


    // ==========================================
    // EXTRACT TOKEN
    // ==========================================

    const token =
      authHeader.substring(7).trim();


    if (!token) {
      return res.status(401).json({
        message: "Authentication token is missing",
      });
    }


    // ==========================================
    // CHECK JWT SECRET
    // ==========================================

    if (!process.env.JWT_SECRET) {
      console.error(
        "AUTH ERROR: JWT_SECRET is missing"
      );

      return res.status(500).json({
        message: "Server authentication configuration error",
      });
    }


    // ==========================================
    // VERIFY TOKEN
    // ==========================================

    const decoded =
      jwt.verify(
        token,
        process.env.JWT_SECRET
      );


    // ==========================================
    // GET USER ID
    // Login currently creates token with:
    // { id: user._id.toString() }
    // ==========================================

    const userId =
      decoded.id ||
      decoded.userId ||
      decoded._id;


    if (!userId) {
      return res.status(401).json({
        message: "Invalid authentication token",
      });
    }


    // ==========================================
    // ATTACH USER TO REQUEST
    // ==========================================

    req.user = {
      id: userId.toString(),
    };


    // ==========================================
    // CONTINUE TO ROUTE
    // ==========================================

    next();

  } catch (error) {

    console.error(
      "AUTH MIDDLEWARE ERROR:",
      error.name,
      "-",
      error.message
    );


    // ==========================================
    // TOKEN EXPIRED
    // ==========================================

    if (
      error.name ===
      "TokenExpiredError"
    ) {
      return res.status(401).json({
        message:
          "Your login session has expired. Please log in again.",
        expired: true,
      });
    }


    // ==========================================
    // INVALID TOKEN
    // ==========================================

    return res.status(401).json({
      message:
        "Invalid authentication token. Please log in again.",
    });

  }
};


module.exports = authMiddleware;