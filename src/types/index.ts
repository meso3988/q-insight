// ============================================
// Q-INSIGHT DATA MODELS
// ============================================

export type UserRole = 'hospital_user' | 'cluster_reviewer' | 'admin' | 'consultant';

export type ConsultantSpecialty = 'general' | 'accreditation' | 'committees' | 'risk_management' | 'charters' | 'patient_safety';

export type ConsultationPathway = 'accreditation' | 'committees' | 'patient_safety' | 'risk_management' | 'charters';

export type ConsultationStatus = 'draft' | 'submitted' | 'in_review' | 'ai_processed' | 'approved' | 'returned' | 'closed';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type MessageSender = 'user' | 'reviewer' | 'ai';

// Hospital
export interface Hospital {
  id: string;
  nameAr: string;
  nameEn: string;
  code: string;
  region: string;
  type: 'primary' | 'secondary' | 'tertiary';
  accreditationStatus: 'accredited' | 'pending' | 'expired';
}

// User
export interface User {
  id: string;
  nameAr: string;
  nameEn: string;
  email: string;
  role: UserRole;
  specialty?: ConsultantSpecialty;
  hospitalId?: string;
  avatar?: string;
  department?: string;
  position?: string;
}

// Consultation Case
export interface ConsultationCase {
  id: string;
  caseNumber: string;
  userId: string;
  hospitalId: string;
  pathway: ConsultationPathway;
  status: ConsultationStatus;
  subject: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  assignedReviewerId?: string;
  riskLevel?: RiskLevel;
  aiSummary?: string;
  aiRiskInsight?: string;
  aiResponse?: string;
  relatedStandards?: string[];
  tags?: string[];
  messageCount?: number;
  priority?: 'urgent' | 'normal';
  attachments?: string[];
}

// Message
export interface Message {
  id: string;
  caseId: string;
  sender: MessageSender;
  senderName: string;
  content: string;
  createdAt: string;
  isOfficial?: boolean;
  attachments?: Attachment[];
}

// Attachment
export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: string;
}

// Audit Report
export interface AuditReport {
  id: string;
  documentName: string;
  documentType: 'policy' | 'procedure' | 'form' | 'guideline';
  hospitalId: string;
  uploadedBy: string;
  uploadedAt: string;
  status: 'pending' | 'in_review' | 'completed';
  complianceScore?: number;
  gaps?: AuditGap[];
  riskLevel?: RiskLevel;
  recommendations?: string[];
  reviewerId?: string;
  reviewedAt?: string;
}

export interface AuditGap {
  id: string;
  standard: string;
  description: string;
  severity: RiskLevel;
  suggestion: string;
}

// Knowledge Item
export interface KnowledgeItem {
  id: string;
  questionAr: string;
  questionEn?: string;
  answerAr: string;
  answerEn?: string;
  pathway: ConsultationPathway;
  tags: string[];
  viewCount: number;
  createdAt: string;
  isAnonymous: boolean;
  relatedStandards?: string[];
}

// Analytics Snapshot
export interface AnalyticsSnapshot {
  id: string;
  date: string;
  totalConsultations: number;
  pendingReviews: number;
  avgResponseTime: number;
  riskDistribution: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  pathwayDistribution: {
    accreditation: number;
    charters: number;
    committees: number;
    patient_safety: number;
    risk_management: number;
  };
  topDomains: { domain: string; count: number }[];
}

// Approval Record
export interface ApprovalRecord {
  id: string;
  caseId: string;
  reviewerId: string;
  action: 'approved' | 'returned' | 'rejected';
  comment?: string;
  timestamp: string;
}

// Navigation Item
export interface NavItem {
  id: string;
  labelAr: string;
  labelEn: string;
  icon: string;
  href: string;
  children?: NavItem[];
  roles?: UserRole[];
  badge?: number;
}
