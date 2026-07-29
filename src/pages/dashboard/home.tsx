import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import {
  PlaneIcon,
  ReceiptIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  TrendingUpIcon,
  AlertTriangleIcon,
  PlusIcon,
  ArrowRightIcon,
  UserCheckIcon,
} from 'lucide-react';

interface TripMock {
  id: string;
  employee: string;
  destination: string;
  dates: string;
  amount: string;
  status: 'approved' | 'pending' | 'rejected';
}

const recentTripsMock: TripMock[] = [
  {
    id: '1',
    employee: 'Ana Beatriz Silva',
    destination: 'São Paulo (CGH)',
    dates: '28/05/2026 - 30/05/2026',
    amount: 'R$ 1.820,00',
    status: 'approved',
  },
  {
    id: '2',
    employee: 'Carlos Eduardo Souza',
    destination: 'Rio de Janeiro (SDU)',
    dates: '02/06/2026 - 05/06/2026',
    amount: 'R$ 2.450,00',
    status: 'pending',
  },
  {
    id: '3',
    employee: 'Mariana Costa',
    destination: 'Belo Horizonte (CNF)',
    dates: '15/06/2026 - 18/06/2026',
    amount: 'R$ 1.150,00',
    status: 'approved',
  },
  {
    id: '4',
    employee: 'Rodrigo Pires',
    destination: 'Porto Alegre (POA)',
    dates: '20/05/2026 - 22/05/2026',
    amount: 'R$ 1.620,00',
    status: 'rejected',
  },
  {
    id: '5',
    employee: 'Juliana Cordeiro',
    destination: 'Recife (REC)',
    dates: '10/06/2026 - 14/06/2026',
    amount: 'R$ 3.800,00',
    status: 'pending',
  },
];

export function Home() {
  const { user } = useAuth();
  const [loadingData, setLoadingData] = useState(true);

  // Simula um atraso de carregamento para demonstrar os Skeletons do Shadcn
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadingData(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getStatusBadge = (status: TripMock['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            Aprovada
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            Pendente
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
            Recusada
          </span>
        );
    }
  };

  if (loadingData) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Mensagem de Boas-vindas Dinâmica */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            {getGreeting()}, {user?.name.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground text-sm">
            Aqui está o resumo geral das viagens e contas corporativas da empresa hoje.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button className="cursor-pointer font-semibold shadow-sm select-none">
            <PlusIcon className="mr-2 size-4" /> Nova Solicitação
          </Button>
        </div>
      </div>

      {/* Cards de Métricas Responsivos */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1 - Total de Viagens */}
        <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Total de Viagens
            </span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <PlaneIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">48</div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUpIcon className="size-3" />
              <span>+12% em relação ao mês anterior</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2 - Gastos do Mês */}
        <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Gastos do Mês
            </span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <ReceiptIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">R$ 68.420,00</div>
            <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <TrendingUpIcon className="size-3" />
              <span>+8.2% do orçamento planejado</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3 - Diárias Pendentes */}
        <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Diárias Pendentes
            </span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <CalendarDaysIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">7</div>
            <div className="flex items-center gap-1 text-xs text-destructive">
              <AlertTriangleIcon className="size-3" />
              <span>3 requerem aprovação imediata</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 4 - Prestação de Contas */}
        <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Prestação de Contas
            </span>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <ClipboardCheckIcon className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">92%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <UserCheckIcon className="size-3" />
              <span>4 aguardando validação final</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grid de Seções */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Seção 1 & 2 - Últimas Viagens (ocupa 2 colunas no desktop) */}
        <Card className="md:col-span-2 border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold">Últimas Solicitações de Viagens</CardTitle>
              <CardDescription>Visualização em tempo real das requisições recentes</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/5 cursor-pointer font-semibold">
              Ver tudo <ArrowRightIcon className="ml-1 size-4" />
            </Button>
          </CardHeader>
          <CardContent className="px-0 md:px-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-muted-foreground font-semibold">
                    <th className="py-3 px-4">Colaborador</th>
                    <th className="py-3 px-4">Destino</th>
                    <th className="py-3 px-4">Período</th>
                    <th className="py-3 px-4">Valor</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentTripsMock.map((trip) => (
                    <tr key={trip.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-foreground">{trip.employee}</td>
                      <td className="py-3.5 px-4 text-muted-foreground">{trip.destination}</td>
                      <td className="py-3.5 px-4 text-muted-foreground text-xs">{trip.dates}</td>
                      <td className="py-3.5 px-4 font-semibold text-foreground">{trip.amount}</td>
                      <td className="py-3.5 px-4 text-center">{getStatusBadge(trip.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Seção 3 - Resumo Financeiro */}
        <Card className="border-border shadow-sm flex flex-col justify-between">
          <div>
            <CardHeader>
              <CardTitle className="text-lg font-bold">Distribuição de Gastos</CardTitle>
              <CardDescription>Divisão orçamentária do mês vigente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Categoria 1 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-foreground">Passagens Aéreas</span>
                  <span className="text-muted-foreground">55% (R$ 37.631,00)</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '55%' }} />
                </div>
              </div>

              {/* Categoria 2 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-foreground">Hospedagem e Estadia</span>
                  <span className="text-muted-foreground">30% (R$ 20.526,00)</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary/80 rounded-full" style={{ width: '30%' }} />
                </div>
              </div>

              {/* Categoria 3 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-foreground">Alimentação e Refeição</span>
                  <span className="text-muted-foreground">10% (R$ 6.842,00)</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary/60 rounded-full" style={{ width: '10%' }} />
                </div>
              </div>

              {/* Categoria 4 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-foreground">Transporte Urbano</span>
                  <span className="text-muted-foreground">5% (R$ 3.421,00)</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary/40 rounded-full" style={{ width: '5%' }} />
                </div>
              </div>
            </CardContent>
          </div>

          <CardContent className="pt-0">
            <Separator className="my-4" />
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-400">
              <AlertTriangleIcon className="size-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Aviso Orçamentário:</span> O subsetor comercial atingiu 90% do teto máximo definido para diárias deste semestre.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Skeleton de Carregamento Completo para o Dashboard
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-8 w-36" />
              <Skeleton className="h-4 w-48" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-8 w-20" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm space-y-6 p-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Home;
