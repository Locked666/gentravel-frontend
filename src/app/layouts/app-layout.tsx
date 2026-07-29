import { Outlet, useLocation, Link } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Separator } from '@/components/ui/separator';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

// Mapeamento de rotas para nomes amigáveis no Breadcrumb
const routeNameMap: Record<string, string> = {
  dashboard: 'Dashboard',
  viagens: 'Viagens',
  gastos: 'Gastos',
  diarias: 'Diárias',
  relatorios: 'Relatórios',
  configuracoes: 'Configurações',
  entities: 'Entities',
};

export function AppLayout() {
  const location = useLocation();
  
  // Divide a URL para gerar os breadcrumbs dinamicamente
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        {/* Sidebar fixa/colapsável */}
        <AppSidebar />
        
        {/* Container principal para o conteúdo */}
        <SidebarInset className="flex flex-col flex-1">
          {/* Header Superior */}
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 transition-[height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 bg-card">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground transition-colors" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              
              {/* Breadcrumbs Dinâmicos */}
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/" className="hover:text-primary transition-colors">
                        GenTravel
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  
                  {pathnames.length === 0 ? (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>Dashboard</BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  ) : (
                    pathnames.map((value, index) => {
                      const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                      const isLast = index === pathnames.length - 1;
                      const label = routeNameMap[value] || value.charAt(0).toUpperCase() + value.slice(1);

                      return (
                        <div key={to} className="flex items-center gap-2">
                          <BreadcrumbSeparator />
                          <BreadcrumbItem>
                            {isLast ? (
                              <BreadcrumbPage>{label}</BreadcrumbPage>
                            ) : (
                              <BreadcrumbLink asChild>
                                <Link to={to} className="hover:text-primary transition-colors">
                                  {label}
                                </Link>
                              </BreadcrumbLink>
                            )}
                          </BreadcrumbItem>
                        </div>
                      );
                    })
                  )}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            
            {/* Header Right Content - Badge do Sistema */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Ambiente de Homologação
              </div>
            </div>
          </header>

          {/* Área principal scrollável do dashboard */}
          <main className="flex-1 overflow-y-auto p-6 bg-muted/40">
            <div className="mx-auto max-w-7xl w-full animate-in fade-in duration-300">
              <Outlet />
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default AppLayout;
