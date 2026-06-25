import { useState, type FormEvent } from 'react';
import { LogIn, UserPlus } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

type AuthMode = 'sign-in' | 'sign-up';

export function AuthScreen() {
  const [authMode, setAuthMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignUp = authMode === 'sign-up';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    const { error: authError } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
    } else if (isSignUp) {
      setMessage('Check your email to confirm your account, then sign in.');
    }

    setIsSubmitting(false);
  }

  function handleModeChange(mode: AuthMode) {
    setAuthMode(mode);
    setError('');
    setMessage('');
  }

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-card__header">
        <p className="eyebrow">Welcome</p>
        <h1 id="auth-title">GlucoFlow</h1>
        <p>Smarter glucose insights.</p>
      </div>

      <div className="auth-toggle" aria-label="Authentication mode">
        <button
          className={authMode === 'sign-in' ? 'auth-toggle__button--active' : ''}
          type="button"
          onClick={() => handleModeChange('sign-in')}
        >
          Sign in
        </button>
        <button
          className={authMode === 'sign-up' ? 'auth-toggle__button--active' : ''}
          type="button"
          onClick={() => handleModeChange('sign-up')}
        >
          Sign up
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Email</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />
        </label>

        {error ? <p className="auth-error">{error}</p> : null}
        {message ? <p className="auth-message">{message}</p> : null}

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSignUp ? (
            <UserPlus aria-hidden="true" size={17} />
          ) : (
            <LogIn aria-hidden="true" size={17} />
          )}
          {isSubmitting ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
        </button>
      </form>
    </section>
  );
}
