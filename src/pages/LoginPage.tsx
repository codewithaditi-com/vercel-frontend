import { useState } from 'react';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import Eye from 'lucide-react/dist/esm/icons/eye';
import EyeOff from 'lucide-react/dist/esm/icons/eye-off';
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check';
import { BrandLogo } from '../components/BrandLogo';
import { ApiServiceError, authRequestApi } from '../services/scamShieldApi';

interface LoginPageProps {
  sessionNotice?: string | null;
  onAuthenticated: (account: { name: string; email: string }) => void;
}

export function LoginPage({ sessionNotice = null, onAuthenticated }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload =
        mode === 'login' ? { email, password } : { name, email, password };
      const data = await authRequestApi(mode, payload);

      sessionStorage.setItem('scamshield_auth_token', data.token);
      sessionStorage.setItem('scamshield_account', JSON.stringify(data.account));
      onAuthenticated(data.account);
    } catch (caught) {
      if (caught instanceof ApiServiceError) {
        setError(caught.message);
      } else {
        setError('Unable to reach the ScamShield AI backend service. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-md">
      <section className="w-full max-w-[440px] border border-light-outline-variant/60 bg-light-surface-container-lowest rounded-lg p-gutter-lg flex flex-col gap-gutter-lg">
        <BrandLogo />

        <div>
          <h1 className="font-display text-headline-lg text-light-on-surface">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            {mode === 'login'
              ? 'Sign in to access your private scan workspace.'
              : 'Register to save and restore your protected activity.'}
          </p>
        </div>

        {sessionNotice && !error && (
          <p
            role="status"
            className="rounded-md bg-warning-container/60 border border-warning/30 px-3 py-2 font-body text-body-md text-on-warning-container"
          >
            {sessionNotice}
          </p>
        )}

        <div className="grid grid-cols-2 rounded-md bg-light-surface-container p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`min-h-[40px] py-2 rounded font-label text-label-md ${
              mode === 'login'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`min-h-[40px] py-2 rounded font-label text-label-md ${
              mode === 'register'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {mode === 'register' && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Full name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                autoComplete="name"
                className="rounded border border-light-outline-variant bg-light-surface-container-low/40 px-3.5 py-2.5 outline-none focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20"
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              className="rounded border border-light-outline-variant bg-light-surface-container-low/40 px-3.5 py-2.5 outline-none focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low/40 px-3.5 py-2.5 pr-12 outline-none focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="w-10 h-10 flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface rounded"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="text-light-error font-body text-body-md">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-2 disabled:opacity-60 hover:bg-light-primary-container transition-colors duration-state-change"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="font-body text-label-sm text-light-on-surface-variant flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-light-primary shrink-0" />
          Credentials are protected and never shown in this interface.
        </p>
      </section>
    </main>
  );
}
