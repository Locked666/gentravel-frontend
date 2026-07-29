import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { Loader2Icon } from 'lucide-react';

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground animate-pulse">
            <span className="font-bold text-lg">GT</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2Icon className="h-4 w-4 animate-spin text-primary" />
            <span>Carregando...</span>
          </div>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    // Redireciona para o dashboard se o usuário já estiver logado
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
export default PublicRoute;
