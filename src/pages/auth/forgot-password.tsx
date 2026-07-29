import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '@/api/auth';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CompassIcon, Loader2Icon, AlertCircleIcon, CheckCircle2Icon } from 'lucide-react';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      setError('Por favor, insira um e-mail válido.');
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.requestPasswordReset({
        email: normalizedEmail,
        redirectTo: `${window.location.origin}/reset-password`
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Falha ao solicitar link de redefinição de senha.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 bg-radial from-muted/50 via-background to-background">
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center animate-in slide-in-from-top-6 duration-500">
          <div className="flex aspect-square size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <CompassIcon className="size-6 animate-spin-slow" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">GenTravel</h1>
          <p className="text-sm text-muted-foreground">
            Recuperação de Senha de Acesso
          </p>
        </div>

        <Card className="border-border shadow-xl bg-card/80 backdrop-blur-md animate-in fade-in duration-700">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold">Esqueceu sua senha?</CardTitle>
            <CardDescription>
              Insira o seu e-mail corporativo para receber as instruções de recuperação.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="space-y-4 animate-in fade-in">
                <div className="flex flex-col items-center gap-3 p-4 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-center">
                  <CheckCircle2Icon className="size-8 text-emerald-500" />
                  <div className="space-y-1">
                    <p className="font-semibold text-sm">Link enviado!</p>
                    <p className="text-xs text-muted-foreground">
                      Enviamos um e-mail com instruções para redefinição para <strong>{email}</strong>.
                    </p>
                  </div>
                </div>
                <Button asChild className="w-full font-semibold">
                  <Link to="/login">Voltar ao Login</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20 animate-in shake duration-300">
                    <AlertCircleIcon className="size-5 shrink-0" />
                    <p>{error}</p>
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

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full font-semibold shadow-md shadow-primary/10 select-none cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    'Enviar link de redefinição'
                  )}
                </Button>
              </form>
            )}

            {!success && (
              <div className="mt-6 text-center text-sm">
                <Link to="/login" className="font-semibold text-primary hover:underline">
                  Voltar ao login
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ForgotPassword;
