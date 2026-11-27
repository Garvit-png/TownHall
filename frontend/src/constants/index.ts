// Rate Limiting
export const CONCERN_COOLDOWN_HOURS = 4;
export const CONCERN_COOLDOWN_MS = CONCERN_COOLDOWN_HOURS * 60 * 60 * 1000;
export const MAX_VOTES_PER_HOUR = 50;
export const MAX_COMMENTS_PER_HOUR = 10;
export const MAX_SEARCHES_PER_MINUTE = 30;
export const MAX_API_REQUESTS_PER_MINUTE = 100;

// Form Validation
export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MIN_TITLE_LENGTH = 10;
export const MIN_DESCRIPTION_LENGTH = 20;

// Pagination
export const CONCERNS_PER_PAGE = 15;
export const COMMENTS_PER_PAGE = 20;

// Categories
export const CATEGORIES = [
  "ADMINISTRATION",
  "INFRASTRUCTURE",
  "ACADEMICS",
  "HOSTEL",
  "FOOD",
  "TRANSPORT",
  "LIBRARY",
  "SPORTS",
  "EVENTS",
  "OTHER",
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  ADMINISTRATION: "Administration",
  INFRASTRUCTURE: "Infrastructure",
  ACADEMICS: "Academics",
  HOSTEL: "Hostel",
  FOOD: "Food & Dining",
  TRANSPORT: "Transport",
  LIBRARY: "Library",
  SPORTS: "Sports & Recreation",
  EVENTS: "Events",
  OTHER: "Other",
};

// Status
export const STATUSES = ["OPEN", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

export const STATUS_LABELS: Record<string, string> = {
  OPEN: "Open",
  UNDER_REVIEW: "Under Review",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export const STATUS_COLORS: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  IN_PROGRESS: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  RESOLVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  CLOSED: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
};

// Sort Options
export const SORT_OPTIONS = [
  { value: "votes", label: "Most Votes" },
  { value: "recent", label: "Recent" },
  { value: "oldest", label: "Oldest" },
  { value: "comments", label: "Most Comments" },
] as const;

// Filter Options
export const FILTER_OPTIONS = [
  { value: "all", label: "All Posts" },
  { value: "my", label: "My Posts" },
  { value: "trending", label: "Trending" },
  { value: "resolved", label: "Resolved" },
  { value: "pending", label: "Pending" },
] as const;

// API Endpoints
export const API_ROUTES = {
  CONCERNS: "/api/concerns",
  VOTES: "/api/votes",
  COMMENTS: "/api/comments",
  ADMIN_CONCERNS: "/api/admin/concerns",
  ADMIN_IDENTITY: "/api/admin/concerns/[id]/identity",
  ADMIN_STATUS: "/api/admin/concerns/[id]/status",
} as const;
