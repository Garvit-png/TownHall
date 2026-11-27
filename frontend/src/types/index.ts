// User Types
export type Role = "STUDENT" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

// Concern Types
export type Category =
  | "ADMINISTRATION"
  | "INFRASTRUCTURE"
  | "ACADEMICS"
  | "HOSTEL"
  | "FOOD"
  | "TRANSPORT"
  | "LIBRARY"
  | "SPORTS"
  | "EVENTS"
  | "OTHER";

export type Status = "OPEN" | "UNDER_REVIEW" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export interface Concern {
  id: string;
  title: string;
  description: string;
  category: Category;
  status: Status;
  voteCount: number;
  commentCount: number;
  authorId: string;
  proposedSolution: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  hasVoted?: boolean; // Client-side only
}

export interface ConcernWithAuthor extends Concern {
  author: {
    id: string;
    email: string;
    name: string | null;
  };
}

// Vote Types
export interface Vote {
  id: string;
  userId: string;
  concernId: string;
  createdAt: Date;
}

// Comment Types
export interface Comment {
  id: string;
  content: string;
  userId: string;
  concernId: string;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    name: string | null;
    image: string | null;
  };
}

// Form Types
export interface CreateConcernInput {
  title: string;
  description: string;
  category: Category;
}

export interface UpdateStatusInput {
  status: Status;
  proposedSolution?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Filter & Sort Types
export type SortOption = "votes" | "recent" | "oldest" | "comments";
export type FilterOption = "all" | "my" | "trending" | "resolved" | "pending";

export interface ConcernFilters {
  search?: string;
  category?: Category;
  status?: Status;
  sort?: SortOption;
  filter?: FilterOption;
  page?: number;
  limit?: number;
}

// Rate Limit Types
export interface RateLimitInfo {
  allowed: boolean;
  remaining?: number;
  resetAt?: Date;
  message?: string;
}
