import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CompassIcon, Loader2Icon, AlertCircleIcon, ShieldAlertIcon } from 'lucide-react';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirection handling
  const state = location.state as { from?: { pathname: string } } | null;
  const from = state?.from?.pathname || '/';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationError(null);

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check simple email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      setValidationError('Por favor, insira um e-mail válido.');
      return;
    }

    if (password.length < 12) {
      setValidationError('A senha deve ter pelo menos 12 caracteres.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login({
        email: normalizedEmail,
        password,
        rememberMe: true
      });
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Falha ao autenticar. Verifique suas credenciais.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 bg-radial from-muted/50 via-background to-background">
      {/* Decorative backdrop blobs */}
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="w-full max-w-md space-y-6">
        {/* Logo and Brand Title */}
        <div className="flex flex-col items-center space-y-2 text-center animate-in slide-in-from-top-6 duration-500">
          <div className="flex aspect-square size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <CompassIcon className="size-6 animate-spin-slow" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">GenTravel</h1>
          <p className="text-sm text-muted-foreground">
            Portal Corporativo de Gestão de Viagens
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="border-border shadow-xl bg-card/80 backdrop-blur-md animate-in fade-in duration-700">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold">Acessar Conta</CardTitle>
            <CardDescription>
              Insira suas credenciais corporativas abaixo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {(error || validationError) && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20 animate-in shake duration-300">
                  <AlertCircleIcon className="size-5 shrink-0" />
                  <p>{validationError || error}</p>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="email">
                  E-mail corporativo
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nome@empresa.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className="bg-background/50 border-input hover:border-muted-foreground/30 focus:border-primary transition-colors duration-200"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="password">
                    Senha de acesso
                  </label>
                  <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                    Esqueceu a senha?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="bg-background/50 border-input hover:border-muted-foreground/30 focus:border-primary transition-colors duration-200"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full font-semibold shadow-md shadow-primary/10 select-none cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  'Entrar no Sistema'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Não tem uma conta? </span>
              <Link to="/cadastro" className="font-semibold text-primary hover:underline">
                Cadastre-se gratuitamente
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer info banner */}
        <div className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
          <ShieldAlertIcon className="size-4" />
          <span>Acesso restrito a colaboradores autorizados.</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
