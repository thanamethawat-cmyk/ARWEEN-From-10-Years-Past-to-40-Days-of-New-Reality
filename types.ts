export enum RiskLevel {
  LOW = 'Low',
  MODERATE = 'Moderate',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  issuer: string;
  level: RiskLevel;
  hash: string; // The digital signature hash
  verified: boolean;
  type: 'FLOOD' | 'DROUGHT' | 'GENERAL';
}

export interface PerpItem {
  id: string;
  day: number; // Day relative to prediction (e.g., T-40)
  action: string;
  category: 'PREPARATION' | 'ASSET_PROTECTION' | 'EVACUATION' | 'SURVIVAL';
  completed: boolean;
}

export interface DeliveryAuditResult {
  status: 'APPROVED' | 'REJECTED';
  confidence_score: number;
  reasoning: string;
  payment_trigger: boolean;
  manifest_match?: boolean; // New field for manifest cross-referencing
}

export interface HistoricalDataPoint {
  year: number;
  floodRisk: number;
  droughtRisk: number;
}
