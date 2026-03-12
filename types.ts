
export interface Quest {
  id: string;
  title: string;
  description: string;
  category: 'focus' | 'social' | 'growth' | 'productivity' | 'resilience' | 'custom';
  impact: Partial<PredictionResults>;
  failureImpact: Partial<PredictionResults>;
  completed: boolean;
  failed: boolean;
  deadline: string; // ISO string
  type: 'daily' | 'weekly';
}

export interface ProbeQuestion {
  id: string;
  text: string;
  yesLabel: string;
  noLabel: string;
  yesImpact: Partial<PredictionResults>;
  noImpact: Partial<PredictionResults>;
}

export interface PredictionResults {
  growth: number;
  productivity: number;
  focus: number;
  resilience: number;
  social_health: number;
}

export interface PredictionResponse {
  predictions: PredictionResults;
  metadata: {
    model_version: string;
    as_of: string;
  };
}

export interface UserStats {
  xp: number;
  level: number;
  influence: 'Low' | 'Medium' | 'High';
  currentFocus: string[];
  isFirstTime: boolean;
  diagnosticFrequency: 'off' | 'weekly' | 'monthly';
  lastDiagnosticAt?: string;
}

export interface NetworkStats {
  totalUsers: number;
  connections: number;
  density: number;
  centrality: number;
}

export interface Recommendation {
  id: string;
  name: string;
  reason: string;
  mutualFriends: number;
  avatar: string;
}

export interface DiagnosticOption {
  label: string;
  value: number; // weight (e.g. 1-10)
  context: string; // Brief explanatory context
}

export interface DiagnosticQuestion {
  id: string;
  statement: string;
  options: DiagnosticOption[];
  targetStat: keyof PredictionResults;
}

export interface DiagnosticAnswer {
  questionId: string;
  value: number;
}

export interface DiagnosticAnalysis {
  stats: PredictionResults;
  suggestedLevel: number;
  insight: string;
  xpReward: number;
}
