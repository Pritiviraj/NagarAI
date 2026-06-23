export type IssueType =
  | 'Pothole'
  | 'Broken Streetlight'
  | 'Water Leakage'
  | 'Graffiti'
  | 'Trash/Illegal Dumping'
  | 'Damaged Sidewalk'
  | 'Other';

export type IssueSeverity = 'Low' | 'Medium' | 'High';

export type IssueStatus = 'Reported' | 'Under Review' | 'In Progress' | 'Resolved';

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  locationText: string;
  latitude: number;
  longitude: number;
  imageUrl: string; // Base64 encoded data URI or static uploaded image URL
  issueType: IssueType;
  severity: IssueSeverity;
  department: string;
  estimatedRepairTime: string;
  status: IssueStatus;
  upvotes: number;
  userEmail: string;
  createdAt: string;
  comments: CivicComment[];
}

export interface CivicComment {
  id: string;
  userEmail: string;
  text: string;
  createdAt: string;
}

export interface IssueAnalysisResult {
  title: string;
  description: string;
  issueType: IssueType;
  severity: IssueSeverity;
  department: string;
  estimatedRepairTime: string;
}

export interface EscalationNotice {
  id: string;
  issueId: string;
  department: string;
  title: string;
  locationText: string;
  message: string;
  createdAt: string;
}

