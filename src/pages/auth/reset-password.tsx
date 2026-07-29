import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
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

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkPasswordRules = (pwd: string): string[] => {
    const errors: string[] = [];
    if (pwd.length < 12) {
      errors.push('Mínimo de 12 caracteres.');
    }
    if (pwd.length > 256) {
      errors.push('Máximo de 256 caracteres.');
    }
    if (!/[a-z]/.test(pwd)) {
      errors.push('Pelo menos uma letra minúscula.');
    }
    if (!/[A-Z]/.test(pwd)) {
      errors.push('Pelo menos uma letra maiúscula.');
    }
    if (!/[0-9]/.test(pwd)) {
      errors.push('Pelo menos um número.');
    }
    if (!/[^A-Za-z0-9]/.test(pwd)) {
      errors.push('Pelo menos um caractere especial (símbolo).');
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationErrors([]);

    if (!token) {
      setError('Token de redefinição ausente ou inválido na URL.');
      return;
    }

    const pwdErrors = checkPasswordRules(password);
    if (pwdErrors.length > 0) {
      setValidationErrors(pwdErrors);
      return;
    }

    if (password !== confirmPassword) {
      setValidationErrors(['As senhas inseridas não são idênticas.']);
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.resetPassword({
        newPassword: password,
        token: token
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Falha ao redefinir a senha.');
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
            Redefinição de Senha
          </p>
        </div>

        <Card className="border-border shadow-xl bg-card/80 backdrop-blur-md animate-in fade-in duration-700">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold">Definir Nova Senha</CardTitle>
            <CardDescription>
              Crie uma senha forte atendendo aos requisitos mínimos de segurança corporativa.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="space-y-4 animate-in fade-in">
                <div className="flex flex-col items-center gap-3 p-4 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-center">
                  <CheckCircle2Icon className="size-8 text-emerald-500" />
                  <div className="space-y-1">
                    <p className="font-semibold text-sm">Senha redefinida com sucesso!</p>
                    <p className="text-xs text-muted-foreground">
                      Agora você já pode utilizar a sua nova credencial para acessar a plataforma.
                    </p>
                  </div>
                </div>
                <Button asChild className="w-full font-semibold">
                  <Link to="/login">Acessar Conta</Link>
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

                {validationErrors.length > 0 && (
                  <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20 space-y-1 animate-in fade-in">
                    <div className="flex items-center gap-2 font-semibold">
                      <AlertCircleIcon className="size-4 shrink-0" />
                      <span>Pendências de Validação:</span>
                    </div>
                    <ul className="list-disc list-inside pl-1 space-y-0.5 text-xs">
                      {validationErrors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="password">
                    Nova Senha
                  </label>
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

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="confirmPassword">
                    Confirmar Nova Senha
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isSubmitting}
                    className="bg-background/50 border-input hover:border-muted-foreground/30 focus:border-primary transition-colors duration-200"
                  />
                </div>

                {/* Visual guidelines for password strength */}
                <div className="text-xs text-muted-foreground space-y-1 bg-muted/30 p-2 rounded border">
                  <p className="font-semibold text-[10px] uppercase tracking-wider text-muted-foreground/80">Requisitos de senha:</p>
                  <div className="grid grid-cols-2 gap-1 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2Icon className={`size-3 shrink-0 ${password.length >= 12 && password.length <= 256 ? 'text-emerald-500' : 'text-muted-foreground/40'}`} />
                      <span>12-256 Caracteres</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2Icon className={`size-3 shrink-0 ${/[A-Z]/.test(password) ? 'text-emerald-500' : 'text-muted-foreground/40'}`} />
                      <span>Letra Maiúscula</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2Icon className={`size-3 shrink-0 ${/[a-z]/.test(password) ? 'text-emerald-500' : 'text-muted-foreground/40'}`} />
                      <span>Letra Minúscula</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2Icon className={`size-3 shrink-0 ${/[0-9]/.test(password) ? 'text-emerald-500' : 'text-muted-foreground/40'}`} />
                      <span>Número</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <CheckCircle2Icon className={`size-3 shrink-0 ${/[^A-Za-z0-9]/.test(password) ? 'text-emerald-500' : 'text-muted-foreground/40'}`} />
                      <span>Símbolo / Caractere Especial</span>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting || !token}
                  className="w-full font-semibold shadow-md shadow-primary/10 select-none cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                      Redefinindo...
                    </>
                  ) : (
                    'Redefinir senha'
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ResetPassword;
