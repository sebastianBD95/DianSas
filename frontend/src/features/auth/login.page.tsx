import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthSplitLayout } from './components/AuthSplitLayout';
import { LoginForm } from './components/LoginForm';
import type { AuthMode } from './types/auth.types';

export function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('login');

  return (
    <AuthSplitLayout>
      <div className="form-top">
        ¿No tienes cuenta? <Link to="/precios">Empezar gratis</Link>
      </div>
      <LoginForm mode={mode} onModeChange={setMode} />
    </AuthSplitLayout>
  );
}
