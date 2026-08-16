import jwt from "jsonwebtoken";

const doctorAuthMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Doctor authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (!decoded.doctorId) {
      return res.status(401).json({
        message: "Invalid doctor token",
      });
    }

    req.doctorId = decoded.doctorId;

    next();
  } catch (error) {
    console.error(
      "Doctor authentication error:",
      error
    );

    return res.status(401).json({
      message: "Invalid or expired doctor token",
    });
  }
};

export default doctorAuthMiddleware;