import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../api/auth.api';
import type { AuthError, AuthMode } from '../types/auth.types';

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export interface LoginFormFieldErrors {
  name?: boolean;
  email?: boolean;
  password?: boolean;
}

export function useLoginForm(mode: AuthMode) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<LoginFormFieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();

  const clearFieldError = (field: keyof LoginFormFieldErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: false } : prev));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: LoginFormFieldErrors = {};
    if (mode === 'register' && name.trim().length === 0) nextErrors.name = true;
    if (!validEmail(email)) nextErrors.email = true;
    if (password.trim().length === 0) nextErrors.password = true;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    setFormError(null);
    try {
      if (mode === 'register') {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigate('/app');
    } catch (err) {
      setFormError((err as AuthError).message);
    } finally {
      setLoading(false);
    }
  };

  return {
    name,
    setName: (v: string) => { setName(v); clearFieldError('name'); },
    email,
    setEmail: (v: string) => { setEmail(v); clearFieldError('email'); },
    password,
    setPassword: (v: string) => { setPassword(v); clearFieldError('password'); },
    remember,
    setRemember,
    errors,
    loading,
    formError,
    handleSubmit,
  };
}
