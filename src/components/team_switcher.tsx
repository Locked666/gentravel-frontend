import * as React from "react"
import { useNavigate } from "react-router-dom"
import { ChevronsUpDown, Plus, Building2, Landmark } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function TeamSwitcher() {
  const { isMobile } = useSidebar()
  const navigate = useNavigate()
  const { organizations, activeOrganizationId, switchOrganization } = useAuth()

  const activeOrg = React.useMemo(() => {
    return (
      organizations.find((org) => org.id === activeOrganizationId) ||
      organizations[0] ||
      null
    )
  }, [organizations, activeOrganizationId])

  const handleSwitch = async (id: string) => {
    try {
      await switchOrganization(id)
    } catch (error) {
      console.error("Falha ao alternar organização:", error)
    }
  }

  if (!activeOrg) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            onClick={() => navigate("/organizacoes")}
            className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <Building2 className="size-4 animate-pulse" />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">Sem Organização</span>
              <span className="truncate text-xs text-muted-foreground">
                Clique para criar
              </span>
            </div>
            <Plus className="ml-auto size-4" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="cursor-pointer select-none data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                {activeOrg.logo ? (
                  <img
                    src={activeOrg.logo}
                    alt={activeOrg.name}
                    className="size-full rounded-lg object-cover"
                  />
                ) : (
                  <Building2 className="size-4" />
                )}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="mb-0.5 truncate leading-none font-bold text-foreground">
                  {activeOrg.name}
                </span>
                <span className="truncate text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Cargo: {activeOrg.role}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg border border-border bg-card"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Organizações
            </DropdownMenuLabel>
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                onClick={() => handleSwitch(org.id)}
                className={`cursor-pointer gap-2 p-2 ${
                  org.id === activeOrganizationId
                    ? "bg-primary/5 font-semibold text-primary focus:bg-primary/10 focus:text-primary"
                    : ""
                }`}
              >
                <div className="flex size-6 items-center justify-center rounded-md border border-border bg-muted/40">
                  {org.logo ? (
                    <img
                      src={org.logo}
                      alt={org.name}
                      className="size-full rounded-md object-cover"
                    />
                  ) : (
                    <Landmark className="size-3.5 shrink-0" />
                  )}
                </div>
                <span className="truncate">{org.name}</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate("/organizacoes")}
              className="cursor-pointer gap-2 p-2 text-muted-foreground hover:text-foreground"
            >
              <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                <Plus className="size-4" />
              </div>
              <div className="text-xs font-semibold">Gerenciar / Criar</div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export default TeamSwitcher
