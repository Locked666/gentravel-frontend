import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PrivateRoute } from '../guards/private-route';
import { PublicRoute } from '../guards/public-route';
import { AppLayout } from '../layouts/app-layout';
import { Login } from '@/pages/auth/login';
import { Register } from '@/pages/auth/register';
import { ForgotPassword } from '@/pages/auth/forgot-password';
import { ResetPassword } from '@/pages/auth/reset-password';
import { Organizations } from '@/pages/organizations';
import { Entities } from '@/pages/entities';
import { Home } from '@/pages/dashboard/home';
import { PageTravel } from '@/pages/travel/PageTravel';
import { PageTravelCalendar } from '@/pages/travel/PageTravelCalendar';
import { AlertCircleIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Página temporária informativa para os módulos secundários
function ModuleStub({ name }: { name: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center min-h-[50vh] bg-card border border-border rounded-xl shadow-sm">
      <div className="p-3 rounded-full bg-primary/10 text-primary mb-4">
        <AlertCircleIcon className="size-8 animate-bounce" />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-foreground">Módulo em Desenvolvimento</h2>
      <p className="text-muted-foreground mt-2 max-w-md text-sm">
        O módulo de <strong>{name}</strong> está sendo integrado com as APIs em ElysiaJS e autenticação do Better Auth.
      </p>
      <Button className="mt-6 cursor-pointer select-none font-semibold" onClick={() => window.history.back()}>
        Voltar à Página Anterior
      </Button>
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas Públicas */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Rotas Privadas (Envoltas por AppLayout) */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            {/* Dashboard Principal */}
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            
            {/* Módulos do Sistema de Viagens */}
            <Route path="/viagens" element={<PageTravel />} />
            <Route path="/viagens/calendario" element={<PageTravelCalendar />} />
            <Route path="/gastos" element={<ModuleStub name="Controle de Gastos" />} />
            <Route path="/diarias" element={<ModuleStub name="Gestão de Diárias" />} />
            <Route path="/relatorios" element={<ModuleStub name="Relatórios Internos" />} />
            <Route path="/configuracoes" element={<ModuleStub name="Configurações" />} />
            <Route path="/organizacoes" element={<Organizations />} />
            <Route path="/entities" element={<Entities />} />
            
            {/* Redirecionamento de rotas inexistentes dentro do painel */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
