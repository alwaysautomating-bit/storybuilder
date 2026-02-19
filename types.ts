export interface UserStory {
  role: string;
  goal: string;
  benefit: string;
}

export interface AcceptanceCriterion {
  id: string;
  text: string;
}

export interface FeedbackItem {
  field: 'role' | 'goal' | 'benefit' | 'overall';
  type: 'success' | 'warning' | 'info';
  message: string;
  suggestion: string;
}

export interface InvestCheck {
  id: 'independent' | 'negotiable' | 'valuable' | 'estimable' | 'small' | 'testable';
  label: string;
  definition: string;
  passed: boolean;
  reasoning: string;
}

export interface StoryEstimation {
  points: number;
  reasoning: string;
  breakdown: {
    complexity: 'Low' | 'Medium' | 'High';
    uncertainty: 'Low' | 'Medium' | 'High';
    effort: 'Low' | 'Medium' | 'High';
  };
}

export interface StoryAnalysis {
  feedback: FeedbackItem[];
  investChecks: InvestCheck[];
  refinedStory?: string;
  estimation?: StoryEstimation;
}

export enum Step {
  INTRODUCTION = 'introduction',
  BUILDER = 'builder',
  CRITERIA = 'criteria',
  REVIEW = 'review'
}
