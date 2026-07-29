import * as React from "react"
import { Link, useLocation } from "react-router-dom"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar"
import {
  LayoutDashboardIcon,
  PlaneIcon,
  ReceiptIcon,
  CalendarDaysIcon,
  BarChart3Icon,
} from "lucide-react"
import { TeamSwitcher } from "./team_switcher"

import { NavMain } from "./nav-main"

// Definição dos itens da sidebar
const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Viagens",
    url: "/viagens",
    icon: PlaneIcon,
  },
  // {
  //   title: "Gastos",
  //   url: "/gastos",
  //   icon: ReceiptIcon,
  // },
  // {
  //   title: "Diárias",
  //   url: "/diarias",
  //   icon: CalendarDaysIcon,
  // },
  // {
  //   title: "Relatórios",
  //   url: "/relatorios",
  //   icon: BarChart3Icon,
  // },
]

const navMain = [
  {
    title: "Cadastro",
    url: "#",
    icon: "",
    isActive: true,
    items: [
      {
        title: "Entidades",
        url: "/entities",
      },
      {
        title: "Usuários",
        url: "#",
      },
      {
        title: "Organizações",
        url: "/organizacoes",
        icon: "",
      },
    ],
  },
  // Frotas
  {
    title: "Frotas",
    url: "#",
    icon: "",
    isActive: true,
    items: [
      {
        title: "Veiculos",
        url: "#",
        icon: "",
      },
      {
        title: "Manutenção",
        url: "#",
      },
    ],
  },
  //  Financeiro
  {
    title: "Financeiro",
    url: "#",
    isActive: true,
    icon: "",
    items: [
      {
        title: "Diárias",
        url: "#",
        icon: "",
      },
      {
        title: "Gastos",
        url: "#",
        icon: "",
      },
    ],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const location = useLocation()

  // Função para verificar se a rota atual corresponde ao item da sidebar
  const isItemActive = (url: string) => {
    if (url === "/") {
      return location.pathname === "/" || location.pathname === "/dashboard"
    }
    return location.pathname.startsWith(url)
  }

  return (
    <Sidebar variant="inset" {...props}>
      {/* Header da Sidebar */}
      <SidebarHeader className="border-b border-sidebar-border/50 py-4">
        <TeamSwitcher />
      </SidebarHeader>

      {/* Conteúdo da Sidebar (Navegação principal) */}
      <SidebarContent className="py-2">
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Gestão Operacional
          </SidebarGroupLabel>
          <SidebarMenu className="mt-2 gap-1 px-1">
            {navigationItems.map((item) => {
              const active = isItemActive(item.url)
              const Icon = item.icon

              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium transition-all duration-250 ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm shadow-primary/10 hover:bg-primary hover:text-primary-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    }`}
                  >
                    <Link to={item.url}>
                      <Icon className="size-4 shrink-0" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <NavMain items={navMain} />
        </SidebarGroup>
      </SidebarContent>

      {/* Footer da Sidebar (Perfil do Usuário) */}
      <SidebarFooter className="border-t border-sidebar-border/50 py-4">
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
