export interface Citizen {
  id: string;
  aadharNumber: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
  address: {
    street: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    district: string;
    ward?: string;
  };
  occupation?: string;
  education?: string;
  verified: boolean;
  registrationDate: string;
  lastLogin?: string;
  profileImage?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  subCategory?: string;
  priority: "low" | "medium" | "high" | "critical";
  status:
    | "submitted"
    | "acknowledged"
    | "in_progress"
    | "resolved"
    | "closed"
    | "rejected";
  citizenId: string;
  citizen: Citizen;
  location: {
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    landmark?: string;
    ward?: string;
    zone?: string;
  };
  attachments?: {
    id: string;
    url: string;
    type: "image" | "video" | "document";
    name: string;
    size: number;
  }[];
  assignedDepartment?: string;
  assignedOfficer?: string;
  submissionDate: string;
  updatedDate: string;
  expectedResolutionDate?: string;
  actualResolutionDate?: string;
  feedback?: {
    rating: number;
    comment?: string;
    date: string;
  };
  tags?: string[];
  relatedIssues?: string[];
  cost?: {
    estimated: number;
    actual?: number;
    approved: boolean;
  };
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  headOfficer: {
    name: string;
    email: string;
    phone: string;
    designation: string;
  };
  contactInfo: {
    email: string;
    phone: string;
    address: string;
  };
  categories: IssueCategory[];
  workingHours: {
    start: string;
    end: string;
    days: string[];
  };
  slaHours: number; // Service Level Agreement in hours
  active: boolean;
  staffCount: number;
  budget?: {
    allocated: number;
    utilized: number;
    year: number;
  };
}

export interface Officer {
  id: string;
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  designation: string;
  department: string;
  permissions: string[];
  active: boolean;
  assignedIssues: string[];
  workload: number; // percentage
  expertise: IssueCategory[];
  performanceRating?: number;
}

export type IssueCategory =
  | "road_and_transport"
  | "water_supply"
  | "electricity"
  | "sanitation"
  | "public_health"
  | "environment"
  | "education"
  | "public_safety"
  | "housing"
  | "taxation"
  | "parks_and_recreation"
  | "public_services"
  | "infrastructure"
  | "pollution"
  | "street_lighting"
  | "drainage"
  | "garbage_collection"
  | "other";

export interface IssueCategoryConfig {
  key: IssueCategory;
  label: string;
  icon: string;
  color: string;
  subCategories: string[];
  typicalSLA: number; // hours
  defaultDepartment?: string;
}

export interface DashboardStats {
  totalIssues: number;
  pendingIssues: number;
  resolvedIssues: number;
  criticalIssues: number;
  totalCitizens: number;
  activeDepartments: number;
  averageResolutionTime: number; // in hours
  citizenSatisfactionRating: number;
  issuesByCategory: { category: IssueCategory; count: number; color: string }[];
  issuesByStatus: { status: string; count: number; color: string }[];
  recentIssues: CivicIssue[];
  departmentPerformance: {
    departmentId: string;
    name: string;
    totalIssues: number;
    resolvedIssues: number;
    avgResolutionTime: number;
    rating: number;
  }[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  relatedEntity?: {
    type: "issue" | "citizen" | "department";
    id: string;
  };
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: "super_admin" | "admin" | "department_head" | "officer";
  department?: string;
  permissions: string[];
  active: boolean;
  lastLogin?: string;
  profileImage?: string;
}

export interface IssueFilter {
  status?: string[];
  category?: IssueCategory[];
  priority?: string[];
  department?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  location?: {
    city?: string;
    ward?: string;
    zone?: string;
  };
  assignedOfficer?: string;
  searchTerm?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  total?: number;
  page?: number;
  limit?: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
