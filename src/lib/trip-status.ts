import type { TripEffectiveStatus } from "@/types/trip"

export const STATUS_BADGE: Record<TripEffectiveStatus, string> = {
  Agendada: "bg-slate-500/10 text-slate-600",
  EmExecucao: "bg-primary/10 text-primary",
  Concluida: "bg-emerald-500/10 text-emerald-600",
  Cancelada: "bg-muted text-muted-foreground",
}

export const STATUS_LABEL: Record<TripEffectiveStatus, string> = {
  Agendada: "Agendada",
  EmExecucao: "Em Execução",
  Concluida: "Concluída",
  Cancelada: "Cancelada",
}

// Solid dot color for calendar day chips — STATUS_BADGE's translucent
// bg-*/10 tints read as near-invisible at chip size, so the calendar needs
// a separate, fuller-opacity token per status.
export const STATUS_DOT: Record<TripEffectiveStatus, string> = {
  Agendada: "bg-slate-500",
  EmExecucao: "bg-primary",
  Concluida: "bg-emerald-500",
  Cancelada: "bg-muted-foreground",
}
