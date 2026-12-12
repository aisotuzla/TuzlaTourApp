import React, { useEffect, useRef, useState } from 'react';
import { LockKeyhole, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import type { Session } from '@supabase/supabase-js';
import type { Language } from '../types';

type Props = {
  lang: Language;
  onAuthenticated?: () => void;
};

const copy = {
  en: {
    title: 'Player account',
    guest: 'You are playing as a guest. Create an account to keep your quest progress when changing phones.',
    signedIn: 'Your quest progress is linked to this account.',
    signIn: 'Sign in',
    create: 'Create account',
    createAction: 'Create account',
    signInAction: 'Sign in',
    switchToSignIn: 'Already have an account? Sign in',
    switchToCreate: 'New here? Create an account',
    email: 'Email address',
    password: 'Password (at least 8 characters)',
    linkSent: 'We sent a verification link to this email. Open it, return to the app, then set your password.',
    verifyReturn: 'After confirming your email, return here. The app will then let you set your password.',
    emailVerified: 'Email verified. Set your password to finish creating the account.',
    confirmedButton: 'I confirmed my email',
    waiting: 'Confirmation is not detected yet. Open the email link, then try again.',
    savePassword: 'Save password',
    name: 'Explorer name (optional)',
    signOut: 'Sign out',
    working: 'Please wait…',
    confirm: 'Account created. Check your email and confirm the address, then sign in here.',
    created: 'Account created and quest progress linked.',
    signed: 'You are signed in.',
    reset: 'Forgot password?',
    resetSent: 'Password reset email sent if this address is registered.',
    generic: 'Authentication failed. Please check your details and try again.',
    guestLabel: 'Guest session',
    accountLabel: 'Account',
  },
  bs: {
    title: 'Korisnički račun',
    guest: 'Igrate kao gost. Kreirajte račun kako biste sačuvali napredak i kada promijenite telefon.',
    signedIn: 'Vaš napredak u potrazi povezan je s ovim računom.',
    signIn: 'Prijava',
    create: 'Kreiraj račun',
    createAction: 'Kreiraj račun',
    signInAction: 'Prijavi se',
    switchToSignIn: 'Već imate račun? Prijavite se',
    switchToCreate: 'Nemate račun? Kreirajte ga',
    email: 'Email adresa',
    password: 'Lozinka (najmanje 8 znakova)',
    linkSent: 'Poslali smo link za potvrdu na ovaj email. Otvorite ga, vratite se u aplikaciju i zatim postavite lozinku.',
    verifyReturn: 'Nakon potvrde emaila vratite se ovdje. Aplikacija će zatim omogućiti postavljanje lozinke.',
    emailVerified: 'Email je potvrđen. Sada postavite lozinku da završite registraciju.',
    confirmedButton: 'Potvrdio sam email',
    waiting: 'Potvrda još nije registrovana. Otvorite link iz emaila pa pokušajte ponovo.',
    savePassword: 'Sačuvaj lozinku',
    name: 'Ime istraživača (opcionalno)',
    signOut: 'Odjava',
    working: 'Sačekajte…',
    confirm: 'Račun je kreiran. Provjerite email i potvrdite adresu, zatim se prijavite.',
    created: 'Račun je kreiran i napredak je povezan.',
    signed: 'Uspješno ste prijavljeni.',
    reset: 'Zaboravljena lozinka?',
    resetSent: 'Ako je adresa registrovana, poslan je email za reset lozinke.',
    generic: 'Prijava nije uspjela. Provjerite podatke i pokušajte ponovo.',
    guestLabel: 'Gostujuća sesija',
    accountLabel: 'Račun',
  },
  de: {
    title: 'Spielerkonto',
    guest: 'Sie spielen als Gast. Erstellen Sie ein Konto, damit Ihr Fortschritt beim Gerätewechsel erhalten bleibt.',
    signedIn: 'Ihr Quest-Fortschritt ist mit diesem Konto verknüpft.',
    signIn: 'Anmelden',
    create: 'Konto erstellen',
    createAction: 'Konto erstellen',
    signInAction: 'Anmelden',
    switchToSignIn: 'Schon ein Konto? Anmelden',
    switchToCreate: 'Neu hier? Konto erstellen',
    email: 'E-Mail-Adresse',
    password: 'Passwort (mindestens 8 Zeichen)',
    linkSent: 'Wir haben einen Bestätigungslink an diese E-Mail gesendet. Öffnen Sie ihn, kehren Sie zur App zurück und legen Sie anschließend Ihr Passwort fest.',
    verifyReturn: 'Kehren Sie nach der Bestätigung Ihrer E-Mail hierher zurück. Anschließend können Sie Ihr Passwort festlegen.',
    emailVerified: 'E-Mail bestätigt. Legen Sie Ihr Passwort fest, um die Registrierung abzuschließen.',
    confirmedButton: 'E-Mail bestätigt',
    waiting: 'Die Bestätigung wurde noch nicht erkannt. Öffnen Sie den Link in der E-Mail und versuchen Sie es erneut.',
    savePassword: 'Passwort speichern',
    name: 'Entdeckername (optional)',
    signOut: 'Abmelden',
    working: 'Bitte warten…',
    confirm: 'Konto erstellt. Bitte E-Mail bestätigen und anschließend hier anmelden.',
    created: 'Konto erstellt und Quest-Fortschritt verknüpft.',
    signed: 'Sie sind angemeldet.',
    reset: 'Passwort vergessen?',
    resetSent: 'Falls registriert, wurde eine E-Mail zum Zurücksetzen gesendet.',
    generic: 'Authentifizierung fehlgeschlagen. Bitte Daten prüfen.',
    guestLabel: 'Gast-Sitzung',
    accountLabel: 'Konto',
  },
  tr: {
    title: 'Oyuncu hesabı',
    guest: 'Misafir olarak oynuyorsunuz. Telefon değiştirseniz bile ilerlemenizi korumak için hesap oluşturun.',
    signedIn: 'Görev ilerlemeniz bu hesaba bağlı.',
    signIn: 'Giriş yap',
    create: 'Hesap oluştur',
    createAction: 'Hesap oluştur',
    signInAction: 'Giriş yap',
    switchToSignIn: 'Zaten hesabınız var mı? Giriş yapın',
    switchToCreate: 'Yeni misiniz? Hesap oluşturun',
    email: 'E-posta adresi',
    password: 'Şifre (en az 8 karakter)',
    linkSent: 'Bu e-posta adresine doğrulama bağlantısı gönderdik. Bağlantıyı açın, uygulamaya geri dönün ve şifrenizi belirleyin.',
    verifyReturn: 'E-postanızı doğruladıktan sonra buraya dönün. Ardından şifrenizi belirleyebilirsiniz.',
    emailVerified: 'E-posta doğrulandı. Hesap oluşturmayı tamamlamak için şifrenizi belirleyin.',
    confirmedButton: 'E-postamı doğruladım',
    waiting: 'Doğrulama henüz algılanmadı. E-postadaki bağlantıyı açıp tekrar deneyin.',
    savePassword: 'Şifreyi kaydet',
    name: 'Kaşif adı (isteğe bağlı)',
    signOut: 'Çıkış yap',
    working: 'Lütfen bekleyin…',
    confirm: 'Hesap oluşturuldu. E-postanızı doğrulayın ve buradan giriş yapın.',
    created: 'Hesap oluşturuldu ve görev ilerlemesi bağlandı.',
    signed: 'Giriş yaptınız.',
    reset: 'Şifremi unuttum?',
    resetSent: 'Kayıtlıysa şifre sıfırlama e-postası gönderildi.',
    generic: 'Kimlik doğrulama başarısız. Bilgilerinizi kontrol edin.',
    guestLabel: 'Misafir oturumu',
    accountLabel: 'Hesap',
  },
};

const PlayerAuthPanel: React.FC<Props> = ({ lang, onAuthenticated }) => {
  const t = copy[lang] || copy.en;
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [authStage, setAuthStage] = useState<'credentials' | 'verify-email' | 'set-password'>('credentials');
  const [pendingPasswordSetup, setPendingPasswordSetup] = useState(false);
  const pendingEmailRefreshRef = useRef<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const pendingEmail = localStorage.getItem('tuzla_pending_player_email')?.trim().toLowerCase();
      if (pendingEmail) {
        setEmail(pendingEmail);
        setPendingPasswordSetup(true);
        setAuthStage('verify-email');
      }
    } catch {
      // Continue with the normal sign-in form if storage is unavailable.
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // A guest is converted by verifying an email identity first, then setting
  // its password. Supabase deliberately separates these two steps.
  useEffect(() => {
    let cancelled = false;
    const syncVerifiedGuestEmail = async () => {
      let pendingEmail = '';
      try {
        pendingEmail = localStorage.getItem('tuzla_pending_player_email')?.trim().toLowerCase() || '';
      } catch {
        return;
      }
      if (!pendingEmail || !session?.user?.email || session.user.email.toLowerCase() !== pendingEmail) return;

      if (session.user.is_anonymous) {
        if (pendingEmailRefreshRef.current === pendingEmail) return;
        pendingEmailRefreshRef.current = pendingEmail;
        const { data, error } = await supabase.auth.refreshSession();
        if (cancelled) return;
        if (error) {
          setError(error.message);
          return;
        }
        if (data.session) setSession(data.session);
        return;
      }

      setEmail(pendingEmail);
      setPendingPasswordSetup(true);
      setAuthStage('set-password');
      setMode('signup');
      setMessage(t.emailVerified);
    };
    void syncVerifiedGuestEmail();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.email, session?.user?.is_anonymous, lang]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || password.length < 8) {
        throw new Error(lang === 'bs' ? 'Unesite ispravan email i lozinku od najmanje 8 znakova.' : 'Enter a valid email and a password with at least 8 characters.');
      }

      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (signInError) throw signInError;
        try { localStorage.removeItem('tuzla_pending_player_email'); } catch { /* ignore storage errors */ }
        setPendingPasswordSetup(false);
        setAuthStage('credentials');
        setMessage(t.signed);
        onAuthenticated?.();
      } else if (authStage === 'set-password') {
        const { error: passwordError } = await supabase.auth.updateUser({ password });
        if (passwordError) throw passwordError;
        const { data: currentUser } = await supabase.auth.getUser();
        if (currentUser.user) {
          const { error: profileError } = await supabase.from('profiles').upsert(
            { id: currentUser.user.id, display_name: displayName.trim() || String(currentUser.user.user_metadata?.display_name || 'Tuzla Explorer') },
            { onConflict: 'id' }
          );
          if (profileError) throw profileError;
        }
        try { localStorage.removeItem('tuzla_pending_player_email'); } catch { /* ignore storage errors */ }
        setPendingPasswordSetup(false);
        setAuthStage('credentials');
        const { data: refreshed } = await supabase.auth.refreshSession();
        if (refreshed.session) setSession(refreshed.session);
        setMessage(t.created);
        onAuthenticated?.();
      } else {
        const metadata = { display_name: displayName.trim() || 'Tuzla Explorer' };
        const { data: current } = await supabase.auth.getSession();

        if (current.session?.user?.is_anonymous) {
          // Preserve the guest's existing quest/XP rows by linking the email
          // identity to this same anonymous user. Supabase requires email
          // verification before a password can be added.
          const { error: linkError } = await supabase.auth.updateUser(
            { email: cleanEmail, data: metadata },
            { emailRedirectTo: window.location.origin }
          );
          if (linkError) throw linkError;
          try { localStorage.setItem('tuzla_pending_player_email', cleanEmail); } catch { /* ignore storage errors */ }
          setEmail(cleanEmail);
          setPendingPasswordSetup(true);
          setAuthStage('verify-email');
          setMessage(t.linkSent);
        } else {
          // Fallback for a visitor who has no anonymous guest session.
          const { data, error: signUpError } = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: {
              data: metadata,
              emailRedirectTo: window.location.origin,
            },
          });
          if (signUpError) throw signUpError;
          if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
            throw Object.assign(new Error('This email already has an account. Sign in instead.'), { code: 'email_exists' });
          }
          if (data.session && data.user) {
            const { error: profileError } = await supabase.from('profiles').upsert(
              { id: data.user.id, display_name: metadata.display_name },
              { onConflict: 'id' }
            );
            if (profileError) throw profileError;
            setMessage(t.created);
            onAuthenticated?.();
          } else {
            setMessage(t.confirm);
          }
        }
      }
    } catch (err) {
      console.error('[Player auth]', err);
      const authError = err as { code?: string; message?: string };
      const code = authError?.code || '';
      const rawMessage = authError?.message || '';
      if (code === 'email_exists' || code === 'identity_already_exists' || code === 'email_address_not_authorized' || /already registered|already been registered|already exists/i.test(rawMessage)) {
        setError(lang === 'bs'
          ? 'Ovaj email već ima račun. Izaberite „Prijava” ili „Zaboravljena lozinka?”.'
          : 'This email already has an account. Choose “Sign in” or “Forgot password?”.');
      } else if (code === 'invalid_credentials') {
        setError(lang === 'bs'
          ? 'Email ili lozinka nisu ispravni. Ako ste zaboravili lozinku, koristite „Zaboravljena lozinka?”.'
          : 'Email or password is incorrect. If you forgot your password, use “Forgot password?”.');
      } else if (code === 'email_not_confirmed') {
        setError(lang === 'bs'
          ? 'Email adresa još nije potvrđena. Provjerite pristiglu poštu i neželjenu poštu.'
          : 'Your email is not confirmed yet. Check your inbox and spam folder.');
      } else if (code === 'over_email_send_rate_limit' || /email rate limit exceeded/i.test(rawMessage)) {
        setError(lang === 'bs'
          ? 'Previše email poruka poslano je u kratkom roku. Sačekajte prije novog pokušaja.'
          : 'Too many emails were sent in a short time. Please wait before trying again.');
      } else {
        setError(rawMessage || t.generic);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setMessage('');
    if (!email.trim()) {
      setError(lang === 'bs' ? 'Prvo unesite email adresu.' : 'Enter your email address first.');
      return;
    }
    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: window.location.origin,
      });
      if (resetError) throw resetError;
      setMessage(t.resetSent);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.generic);
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setError('');
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      setSession(null);
      setMessage('');
      setMode('signin');
      onAuthenticated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.generic);
    } finally {
      setBusy(false);
    }
  };

  const isPermanentAccount = !!session?.user && !session.user.is_anonymous && !!session.user.email && !pendingPasswordSetup;

  return (
    <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          {isPermanentAccount ? <ShieldCheck className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-black text-slate-900">{t.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {isPermanentAccount ? t.signedIn : t.guest}
          </p>
          {isPermanentAccount ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-700">
                <Mail className="h-4 w-4 shrink-0 text-blue-600" />
                <span className="truncate">{session?.user.email}</span>
              </span>
              <button type="button" onClick={handleSignOut} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                <LogOut className="h-3.5 w-3.5" /> {t.signOut}
              </button>
            </div>
          ) : (
            <>
              {authStage === 'credentials' && (
                <div className="mt-3 inline-flex rounded-xl bg-slate-100 p-1">
                  <button type="button" onClick={() => { setMode('signup'); setAuthStage('credentials'); setMessage(''); setError(''); }} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${mode === 'signup' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-500'}`}>
                    {t.create}
                  </button>
                  <button type="button" onClick={() => { setMode('signin'); setAuthStage('credentials'); setMessage(''); setError(''); }} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${mode === 'signin' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-500'}`}>
                    {t.signIn}
                  </button>
                </div>
              )}
              {authStage === 'verify-email' ? (
                <div className="mt-3 space-y-2">
                  <p className="text-xs leading-relaxed text-slate-600">
                    {t.verifyReturn}
                  </p>
                  <button type="button" onClick={async () => {
                    setBusy(true);
                    setError('');
                    try {
                      const { data, error: refreshError } = await supabase.auth.refreshSession();
                      if (refreshError) throw refreshError;
                      if (data.session) setSession(data.session);
                      if (data.session?.user?.email && !data.session.user.is_anonymous) {
                        setAuthStage('set-password');
                        setMessage(t.emailVerified);
                      } else {
                        setMessage(t.waiting);
                      }
                    } catch (e) {
                      setError(e instanceof Error ? e.message : t.generic);
                    } finally {
                      setBusy(false);
                    }
                  }} disabled={busy} className="rounded-xl bg-gradient-to-r from-blue-700 to-blue-800 px-4 py-2 text-xs font-black text-white disabled:opacity-50">
                    {t.confirmedButton}
                  </button>
                </div>
              ) : authStage === 'set-password' || authStage === 'credentials' ? (
              <form onSubmit={handleSubmit} className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {mode === 'signup' && authStage === 'credentials' && (
                  <label className="grid gap-1 text-[11px] font-bold text-slate-600 sm:col-span-2">
                    {t.name}
                    <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="nickname" maxLength={40} className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                  </label>
                )}
                <label className="grid gap-1 text-[11px] font-bold text-slate-600">
                  {t.email}
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required disabled={authStage === 'set-password'} className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60" />
                </label>
                <label className="grid gap-1 text-[11px] font-bold text-slate-600">
                  {t.password}
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={8} required className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                </label>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <button type="submit" disabled={busy} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-blue-800 px-4 py-2 text-xs font-black text-white shadow-md hover:from-blue-600 hover:to-blue-700 disabled:opacity-50">
                    <LockKeyhole className="h-3.5 w-3.5" /> {busy ? t.working : authStage === 'set-password' ? t.savePassword : mode === 'signup' ? t.createAction : t.signInAction}
                  </button>
                  {mode === 'signin' && (
                    <button type="button" onClick={handleResetPassword} disabled={busy} className="text-xs font-bold text-blue-700 underline underline-offset-2 disabled:opacity-50">
                      {t.reset}
                    </button>
                  )}
                </div>
              </form>
              ) : null}
            </>
          )}
          {message && <p role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">{message}</p>}
          {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">{error}</p>}
        </div>
      </div>
    </section>
  );
};

export default PlayerAuthPanel;
