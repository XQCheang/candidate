export enum WorkArrangement {
  REMOTE = 'WFH',
  ONSITE = 'On-Site',
  HYBRID = 'Hybrid'
}

export enum EmploymentType {
  FULL_TIME = 'Full-Time',
  PART_TIME = 'Part-Time',
  CONTRACT = 'Contract',
  CASUAL = 'Casual'
}

export enum JobRole {
  ADMIN = 'Admin',
  CUSTOMER_SERVICE = 'Customer Service',
  DATA_ENTRY = 'Data Entry',
  SALES = 'Sales',
  OTHER = 'Other'
}

export interface Candidate {
  id: string;
  name: string;
  contact: string; // Phone or Email
  workArrangement: WorkArrangement;
  employmentType: EmploymentType;
  preferredRoles: JobRole[];
  otherRoleDetails?: string; // Specifics if "Other" is selected
  suitableJobLink?: string; // Link to a suitable job posting
  suitableJobImage?: string; // Base64 string of the job image
  isJobApplied?: boolean; // Track if the job has been applied to
  expectedSalary: string;
  dateAdded: string; // ISO String
  notes: string;
  status: 'New' | 'Contacted' | 'Interviewing' | 'Applied' | 'Hired' | 'Rejected';
}