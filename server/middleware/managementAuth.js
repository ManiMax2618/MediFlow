import jwt from "jsonwebtoken";

const managementAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Management authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (!decoded.managementUserId) {
      return res.status(403).json({
        success: false,
        message: "Invalid management token",
      });
    }

    req.managementUserId =
      decoded.managementUserId;

    req.managementRole =
      decoded.role;

    next();
  } catch (error) {
    console.error(
      "Management authentication error:",
      error
    );

    return res.status(401).json({
      success: false,
      message: "Invalid or expired management token",
    });
  }
};

export default managementAuth;