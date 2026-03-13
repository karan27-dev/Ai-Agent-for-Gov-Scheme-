// ─── Scheme ──────────────────────────────────────────────────────────────────
export interface Scheme {
    id: string;
    name: string;
    ministry: string;
    state: string | "Central";
    category: SchemeCategory;
    benefit: string;
    benefitValue: string;
    deadline: string | null;
    eligibilitySummary: string;
    documentsRequired: string[];
    portalUrl: string;
    automatable: boolean;
    tags: string[];
}

export type SchemeCategory =
    | "Agriculture"
    | "Education"
    | "Housing"
    | "Health"
    | "Employment"
    | "Finance"
    | "Women"
    | "Disability"
    | "Social Security"
    | "Other";

// ─── Match ────────────────────────────────────────────────────────────────────
export interface SchemeMatch {
    scheme: Scheme;
    score: number;           // 0–100
    confidence: "High" | "Medium" | "Low";
    matchedCriteria: string[];
    missedCriteria: string[];
    reasoning: string;
    status: ApplicationStatus;
}

// ─── Application ──────────────────────────────────────────────────────────────
export type ApplicationStatus =
    | "eligible"
    | "documents_pending"
    | "submitted"
    | "under_review"
    | "approved"
    | "rejected"
    | "not_started";

export interface Application {
    id: string;
    schemeId: string;
    schemeName: string;
    status: ApplicationStatus;
    submittedAt: string | null;
    updatedAt: string;
    timeline: TimelineEvent[];
    referenceNumber: string | null;
    pdfUrl: string | null;
}

export interface TimelineEvent {
    id: string;
    label: string;
    description: string;
    timestamp: string;
    status: "done" | "active" | "pending";
    icon: string;
}

// ─── Document ─────────────────────────────────────────────────────────────────
export type DocStatus = "pending" | "uploaded" | "ocr_processing" | "verified" | "rejected";

export interface UserDocument {
    id: string;
    name: string;
    type: DocumentType;
    status: DocStatus;
    uploadedAt: string | null;
    ocrFields: Record<string, string>;
    validationErrors: string[];
    fileUrl: string | null;
}

export type DocumentType =
    | "aadhaar"
    | "pan"
    | "income_certificate"
    | "caste_certificate"
    | "land_record"
    | "bank_passbook"
    | "photo"
    | "ration_card"
    | "disability_certificate"
    | "education_certificate"
    | "other";

// ─── User Profile ─────────────────────────────────────────────────────────────
export interface UserProfile {
    id: string;
    name: string;
    age: number;
    gender: "Male" | "Female" | "Other";
    state: string;
    district: string;
    village: string;
    locationType: "Rural" | "Urban" | "Semi-Urban";
    incomeRange: IncomeRange;
    occupation: string;
    educationLevel: EducationLevel;
    disabilityStatus: boolean;
    casteCategory: CasteCategory;
    landOwnership: boolean;
    landAreaAcres: number | null;
    familySize: number;
    dependents: number;
    existingBenefits: string[];
    hasBankAccount: boolean;
    hasAadhaar: boolean;
    hasPan: boolean;
    mobileNumber: string;
    completionScore: number;
}

export type IncomeRange =
    | "Below 1L"
    | "1L–2.5L"
    | "2.5L–5L"
    | "5L–10L"
    | "Above 10L";

export type EducationLevel =
    | "No Formal Education"
    | "Primary"
    | "Secondary"
    | "Higher Secondary"
    | "Graduate"
    | "Post Graduate";

export type CasteCategory = "General" | "OBC" | "SC" | "ST" | "Not Specified";

// ─── Agent Task ───────────────────────────────────────────────────────────────
export interface AgentTask {
    id: string;
    type: AgentTaskType;
    status: "queued" | "running" | "done" | "failed";
    createdAt: string;
    updatedAt: string;
    payload: Record<string, unknown>;
    result: string | null;
    retryCount: number;
}

export type AgentTaskType =
    | "crawl_schemes"
    | "compute_eligibility"
    | "process_document"
    | "trigger_application"
    | "send_notification"
    | "generate_pdf";

// ─── Notification ─────────────────────────────────────────────────────────────
export interface Notification {
    id: string;
    type: "match" | "status" | "document" | "deadline" | "system";
    title: string;
    body: string;
    timestamp: string;
    read: boolean;
    actionUrl: string | null;
}
