export interface PlanFeature {
  text: string;
  muted?: boolean;
}

export interface Plan {
  id: 'basico' | 'pro' | 'empresa';
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  featured?: boolean;
  ctaLabel: string;
  ctaVariant: 'primary' | 'ghost';
  featuresLabel: string;
  features: PlanFeature[];
}

export type CompareCellType = 'check' | 'dash' | 'text';

export interface CompareCell {
  type: CompareCellType;
  value?: string;
}

export interface CompareRow {
  feature: string;
  basico: CompareCell;
  pro: CompareCell;
  empresa: CompareCell;
}

export interface CompareGroup {
  title: string;
  rows: CompareRow[];
}

export interface FaqItemData {
  question: string;
  answer: string;
}
