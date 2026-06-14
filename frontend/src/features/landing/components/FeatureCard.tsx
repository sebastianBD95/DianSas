import type { ReactNode } from 'react';
import type { FeatureItem } from '../data/landing.content';

const icons: Record<FeatureItem['id'], ReactNode> = {
  invoice: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="13 2 13 9 20 9"></polyline>
      <path d="M19 4l-2 16H7L5 4z"></path>
      <path d="M9 13l2 2 4-4"></path>
    </svg>
  ),
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9"></rect>
      <rect x="14" y="3" width="7" height="5"></rect>
      <rect x="14" y="12" width="7" height="9"></rect>
      <rect x="3" y="16" width="7" height="5"></rect>
    </svg>
  ),
  api: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6"></polyline>
      <polyline points="8 6 2 12 8 18"></polyline>
    </svg>
  ),
};

interface FeatureCardProps {
  feature: FeatureItem;
}

export function FeatureCard({ feature }: FeatureCardProps) {
  return (
    <div className="feat-card reveal">
      <div className="feat-ic">{icons[feature.id]}</div>
      <h3>{feature.title}</h3>
      <p>{feature.body}</p>
      <span className="feat-tag">{feature.tag}</span>
    </div>
  );
}
