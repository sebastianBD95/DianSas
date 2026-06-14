import type { ReactNode } from 'react';
import { BrandPanel } from './BrandPanel';
import '../auth.css';

interface AuthSplitLayoutProps {
  children: ReactNode;
}

export function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
  return (
    <div className="shell">
      <BrandPanel />
      <div className="form-panel">{children}</div>
    </div>
  );
}
