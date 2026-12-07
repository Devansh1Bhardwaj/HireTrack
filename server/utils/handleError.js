// One place to turn errors into clean JSON responses
module.exports = (res, error) => {
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).json({ message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid value or id" });
  }
  console.error(error);
  return res.status(500).json({ message: "Server error" });
};
