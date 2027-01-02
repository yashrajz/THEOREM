export type UserRole = "guest" | "user" | "admin";

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export interface DSAProblem {
  id?: string;
  sr_no: number;
  sub_sr_no: number | null;
  excel_row: number;
  phase: string;
  phase_order: number;
  topic: string;
  subtopic: string;
  name: string;
  slug: string;
  url: string | null;
  platform: string | null;
  difficulty: DifficultyLevel | null;
  source_status: string | null;
  source_notes: string | null;
  source_revisit: string | null;
}

export interface TopicSummaryRow {
  order: number;
  topic: string;
  d1: number;
  d2: number;
  d3: number;
  d4: number;
  d5: number;
  total: number;
}

export interface DSASeedDataset {
  phases: string[];
  topic_summary: TopicSummaryRow[];
  problems: DSAProblem[];
  instructions: string[];
}

export interface UserProblemProgress {
  problem_slug: string;
  is_solved: boolean;
  solved_at: string | null;
  revisit_status: "none" | "revisit" | "can_revisit" | "done";
  is_bookmarked: boolean;
}

export interface UserProblemNote {
  problem_slug: string;
  content: string;
  approach?: string;
  logic?: string;
  time_complexity?: string;
  space_complexity?: string;
  mistakes?: string;
  observations?: string;
  updated_at: string;
}

export interface CoreSubject {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  topics: {
    slug: string;
    title: string;
    summary: string;
    readTime: string;
  }[];
  interviewQuestions: {
    id: string;
    question: string;
    shortAnswer: string;
    detailedExplanation: string;
    example?: string;
    importantPoints: string[];
    difficulty: DifficultyLevel;
  }[];
}

export interface RoadmapDefinition {
  slug: string;
  title: string;
  subtitle: string;
  duration: string;
  level: string;
  stages: {
    id: string;
    title: string;
    description: string;
    topics: string[];
    prerequisites?: string[];
    projectSuggestion: string;
  }[];
}

export interface ImportReviewRecord {
  id: string;
  sr_no: number;
  phase: string;
  topic: string;
  subtopic: string;
  name: string;
  url: string | null;
  platform: string;
  difficulty: DifficultyLevel | null;
  source_status: string | null;
  source_revisit: string | null;
  source_notes: string | null;
  issues: string[];
  isDuplicate: boolean;
  isValid: boolean;
  selected: boolean;
}
