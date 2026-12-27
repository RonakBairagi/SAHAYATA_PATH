export type Language = 'bn' | 'hi' | 'en';

export type FitLabel =
  | 'MAY_FIT'
  | 'CHECK_ONE_MORE_CONDITION'
  | 'NOT_ENOUGH_INFORMATION';

export type DocumentCheckStatus =
  | 'ready'
  | 'needs_checking'
  | 'not_available'
  | 'not_applicable'
  | 'unsure';

export type TrackerStatus =
  | 'not_started'
  | 'preparing_documents'
  | 'ready_to_apply'
  | 'submitted'
  | 'waiting_for_response'
  | 'need_clarification'
  | 'need_to_contact_authority'
  | 'completed';

export type SchemeCategory =
  | 'health'
  | 'education'
  | 'pension'
  | 'women_child'
  | 'food_ration'
  | 'employment'
  | 'disability'
  | 'housing'
  | 'social_security';

export interface LocalizedText {
  en: string;
  bn: string;
  hi: string;
}

export interface SourceReference {
  name: string;
  url: string;
  lastVerifiedDate: string;
  recordMode: 'demo_curated' | 'live_myscheme';
  officialLanguageNote?: string;
}

export interface FitQuestionOption {
  value: string;
  label: LocalizedText;
  /** 'match' = consistent with scheme rule, 'mismatch' = may not satisfy rule, 'uncertain' = needs confirmation */
  intent: 'match' | 'mismatch' | 'uncertain' | 'prefer_not';
  guidanceNote?: LocalizedText;
}

export interface FitQuestion {
  id: string;
  prompt: LocalizedText;
  explanation: LocalizedText;
  whyAsked: LocalizedText;
  required: boolean;
  /** Condition key for summary explanations */
  conditionLabel: LocalizedText;
  options: FitQuestionOption[];
  /** Optional conditional display rule: show only if another question has a specific value */
  showIf?: {
    questionId: string;
    equals: string[];
  };
  /** Where to confirm if the user is unsure */
  confirmAt?: LocalizedText;
}

export interface DocumentRequirement {
  id: string;
  name: LocalizedText;
  whyRequired: LocalizedText;
  whatToCheck: LocalizedText;
  /** Research-linked verification checks (spelling, category, bank seeding, etc.) */
  matchCheckTags: ('name_spelling' | 'category_match' | 'bank_link' | 'age_proof' | 'active_mobile' | 'address_match')[];
  requiredWhen?: LocalizedText;
  officialNote?: LocalizedText;
  sourceUrl: string;
}

export interface FollowUpStep {
  channel: LocalizedText;
  instructions: LocalizedText;
  retainItems: LocalizedText[];
  officialTrackingUrl?: string;
  delayOrIssueRoute: LocalizedText;
}

export interface SchemeRecord {
  id: string;
  slug: string;
  jurisdiction: 'state' | 'central';
  state: string;
  category: SchemeCategory;
  beneficiaryGroups: string[];
  name: LocalizedText;
  shortSummary: LocalizedText;
  benefitOverview: LocalizedText;
  department: LocalizedText;
  translationNote: 'reviewed' | 'explanatory';
  isPrimaryDemo?: boolean;
  officialSource: SourceReference;
  applicationChannel: {
    mode: 'online' | 'offline_camp' | 'hybrid' | 'institution';
    summary: LocalizedText;
    officialUrl: string;
    campNote?: LocalizedText;
  };
  fitQuestions: FitQuestion[];
  documents: DocumentRequirement[];
  officeIds: string[];
  questionsToAskAtOffice: LocalizedText[];
  followUp: FollowUpStep;
  keyConditionsSummary: LocalizedText[];
  caveat: LocalizedText;
}

export interface OfficeContact {
  id: string;
  name: LocalizedText;
  department: LocalizedText;
  address: LocalizedText;
  contactNumber?: string;
  email?: string;
  officialWebsite: string;
  applicableSchemes: string[];
  verificationStatus: 'verified_official_portal' | 'needs_local_confirmation';
  verificationNote: LocalizedText;
  sourceUrl: string;
  lastVerifiedDate: string;
  coordinatesNote?: string;
}

export interface FitEvaluationResult {
  schemeId: string;
  label: FitLabel;
  matchedConditions: { questionId: string; label: LocalizedText; selectedLabel: LocalizedText }[];
  uncertainConditions: {
    questionId: string;
    label: LocalizedText;
    reason: LocalizedText;
    confirmAt?: LocalizedText;
  }[];
  mismatchConditions: {
    questionId: string;
    label: LocalizedText;
    reason: LocalizedText;
    confirmAt?: LocalizedText;
  }[];
  unansweredRequired: { questionId: string; label: LocalizedText }[];
  summary: LocalizedText;
  nextAction: LocalizedText;
  source: SourceReference;
  disclaimer: LocalizedText;
}

export interface SavedSchemeProgress {
  schemeId: string;
  fitAnswers: Record<string, string>;
  fitLabel?: FitLabel;
  documentStatuses: Record<string, DocumentCheckStatus>;
  trackerStatus: TrackerStatus;
  submittedDate?: string;
  privateNote?: string;
  retainedAcknowledgement?: boolean;
  retainedSmsAlert?: boolean;
  updatedAt: string;
  actionItems?: { id: string; text: string; done: boolean; sourceSchemeId?: string }[];
}

export interface AppConfigStatus {
  dataMode: 'demo' | 'live_myscheme';
  dataModeLabel: string;
  geminiConfigured: boolean;
  geminiModel: string;
  mySchemeConfigured: boolean;
  mapsConfigured: boolean;
  serverHealthy: boolean;
}

export interface AssistantCitation {
  schemeId: string;
  schemeName: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  excerpt: string;
}

export interface AssistantActionSuggestion {
  title: string;
  type: 'fit_check' | 'document' | 'office' | 'print' | 'follow_up';
  schemeId?: string;
}

export interface AssistantResponse {
  reply: string;
  grounded: boolean;
  mode: 'gemini_live' | 'local_grounded_fallback';
  language: Language;
  citations: AssistantCitation[];
  uncertaintyNote?: string;
  suggestedActions: AssistantActionSuggestion[];
  toolsUsed?: string[];
}
