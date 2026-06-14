import type { ComponentType } from 'react';

interface PlaceholderViewProps {
  icon: ComponentType;
  title: string;
  description: string;
}

export function PlaceholderView({ icon: Icon, title, description }: PlaceholderViewProps) {
  return (
    <div className="ph">
      <div className="ic"><Icon /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
