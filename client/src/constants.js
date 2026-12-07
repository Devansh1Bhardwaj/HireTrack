export const STATUSES = ["Applied", "Assessment", "Interview", "Offer", "Rejected"];
export const CATEGORIES = ["DSA", "Aptitude", "Development"];
export const PRIORITIES = ["High", "Medium", "Low"];

// Dates are stored at UTC midnight, so format them in UTC to avoid off-by-one days
export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Not set";

// For <input type="date"> which wants yyyy-mm-dd
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

// Whole days from today until a date (negative = already passed)
export const daysUntil = (d) => {
  if (!d) return null;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(d).getTime() - today) / 86400000);
};
