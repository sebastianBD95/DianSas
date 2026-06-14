import { Link } from 'react-router-dom';
import { OAuthButtons } from './OAuthButtons';
import { PasswordInput } from './PasswordInput';
import { useLoginForm } from '../hooks/useLoginForm';
import type { AuthMode } from '../types/auth.types';

interface LoginFormProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
}

export function LoginForm({ mode, onModeChange }: LoginFormProps) {
  const {
    name, setName,
    email, setEmail,
    password, setPassword,
    remember, setRemember,
    errors, loading, formError, handleSubmit,
  } = useLoginForm(mode);

  const isRegister = mode === 'register';

  return (
    <div className="form-box">
      <div className="mobile-logo">
        <Link to="/" className="logo">Emite<span className="dot"></span></Link>
      </div>
      <h2>{isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
      <p className="sub">
        {isRegister
          ? 'Empieza a facturar electrónicamente en minutos.'
          : 'Bienvenido de vuelta. Entra a tu panel de facturación.'}
      </p>

      <OAuthButtons />
      <div className="divider">o con tu correo</div>

      <form noValidate onSubmit={handleSubmit}>
        {isRegister && (
          <div className={`field${errors.name ? ' invalid' : ''}`}>
            <label htmlFor="name">Nombre de tu empresa</label>
            <div className="input-wrap">
              <input
                type="text"
                id="name"
                placeholder="Café del Andén S.A.S"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={errors.name ? 'err' : undefined}
              />
            </div>
            <div className="msg">Ingresa el nombre de tu empresa.</div>
          </div>
        )}

        <div className={`field${errors.email ? ' invalid' : ''}`}>
          <label htmlFor="email">Correo electrónico</label>
          <div className="input-wrap">
            <input
              type="email"
              id="email"
              placeholder="tu@empresa.co"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? 'err' : undefined}
            />
          </div>
          <div className="msg">Ingresa un correo válido.</div>
        </div>

        <div className={`field${errors.password ? ' invalid' : ''}`}>
          <label htmlFor="pw">Contraseña</label>
          <PasswordInput
            id="pw"
            value={password}
            onChange={setPassword}
            error={errors.password}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          <div className="msg">Ingresa tu contraseña.</div>
        </div>

        <div className="row-between">
          <label className="remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span className="checkbox">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            Mantener sesión
          </label>
          {!isRegister && <a href="#" className="forgot">¿Olvidaste tu contraseña?</a>}
        </div>

        {formError && <p className="form-error">{formError}</p>}

        <button type="submit" className={`btn-submit${loading ? ' loading' : ''}`} disabled={loading}>
          <span className="spin"></span>
          <span className="label">{isRegister ? 'Crear cuenta →' : 'Entrar al panel →'}</span>
        </button>
      </form>

      <p className="legal">
        {isRegister ? (
          <>¿Ya tienes cuenta?{' '}
            <button type="button" className="link-btn" onClick={() => onModeChange('login')}>Inicia sesión</button>
          </>
        ) : (
          <>¿No tienes cuenta?{' '}
            <button type="button" className="link-btn" onClick={() => onModeChange('register')}>Crear una</button>
          </>
        )}
      </p>
      <p className="legal">Al continuar aceptas los <a href="#">Términos</a> y la <a href="#">Política de privacidad</a> de Emite SAS.</p>
    </div>
  );
}
