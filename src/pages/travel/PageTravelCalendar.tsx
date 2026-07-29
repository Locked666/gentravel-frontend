import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"
import { tripsApi } from "@/api/trips"
import { vehiclesApi } from "@/api/vehicles"
import { organizationsApi } from "@/api/organizations"
import type { OrganizationMember, Trip } from "@/types/trip"
import type { Vehicle } from "@/types/vehicle"
import { STATUS_BADGE, STATUS_DOT, STATUS_LABEL } from "@/lib/trip-status"
import {
  addDays,
  addMonths,
  buildMonthGrid,
  buildWeekDays,
  isSameDay,
  isSameMonth,
  startOfWeek,
  toApiDate,
  tripOccursOnDay,
  WEEKDAY_LABELS_SHORT,
} from "@/lib/date-utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  AlertCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ListIcon,
  Loader2Icon,
} from "lucide-react"

type CalendarViewMode = "month" | "week"

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback
}

function formatPeriod(departureAt: string, returnAt: string) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
  return `${formatter.format(new Date(departureAt))} — ${formatter.format(new Date(returnAt))}`
}

function TripChip({ trip }: { trip: Trip }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs hover:bg-muted/70"
        >
          <span
            className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT[trip.effectiveStatus]}`}
          />
          <span className="truncate">{trip.entity.name}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-heading text-sm font-medium">{trip.entity.name}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATUS_BADGE[trip.effectiveStatus]}`}
          >
            {STATUS_LABEL[trip.effectiveStatus]}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {formatPeriod(trip.departureAt, trip.returnAt)}
        </p>
        <p className="text-xs text-muted-foreground">
          Tipo: {trip.type} · Local: {trip.location}
        </p>
        {trip.vehicle && (
          <p className="font-mono text-xs text-muted-foreground">
            Veículo: {trip.vehicle.plate} — {trip.vehicle.model}
          </p>
        )}
        <p className="text-sm">{trip.description}</p>
        <div className="space-y-1">
          <p className="text-xs font-medium">Técnicos</p>
          {trip.technicians.map((t) => (
            <p key={t.id} className="text-xs text-muted-foreground">
              {t.user.name} — {t.checkInAt ? "check-in confirmado" : "pendente"}
            </p>
          ))}
        </div>
        <Link
          to="/viagens"
          className="inline-block text-xs font-medium text-primary hover:underline"
        >
          Ver na lista de viagens →
        </Link>
      </PopoverContent>
    </Popover>
  )
}

export function PageTravelCalendar() {
  const { activeOrganizationId, currentRole } = useAuth()
  const canManage = currentRole === "gestor" || currentRole === "administrador"

  const [view, setView] = useState<CalendarViewMode>("month")
  const [anchor, setAnchor] = useState(new Date())
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [vehicleId, setVehicleId] = useState("")
  const [technicianUserId, setTechnicianUserId] = useState("")
  const [showCancelled, setShowCancelled] = useState(false)

  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [technicians, setTechnicians] = useState<OrganizationMember[]>([])

  // Vehicle/technician filters are manager-only: the backend grants
  // vehicle:read and member:read to gestor/administrador only, a tecnico's
  // trip list is already self-scoped server-side so the filter is moot.
  useEffect(() => {
    if (!canManage) return
    let cancelled = false
    void (async () => {
      try {
        const [vehicleList, technicianList] = await Promise.all([
          vehiclesApi.list(),
          organizationsApi.listMembers("tecnico"),
        ])
        if (!cancelled) {
          setVehicles(vehicleList)
          setTechnicians(technicianList)
        }
      } catch {
        // Filter dropdowns are non-critical — fail silently, filters just
        // stay empty rather than blocking the calendar from rendering.
      }
    })()
    return () => {
      cancelled = true
    }
  }, [canManage, activeOrganizationId])

  const monthGrid = useMemo(() => buildMonthGrid(anchor), [anchor])
  const weekDays = useMemo(() => buildWeekDays(anchor), [anchor])

  const rangeFrom = view === "month" ? monthGrid[0][0] : weekDays[0]
  const rangeTo =
    view === "month"
      ? monthGrid[monthGrid.length - 1][6]
      : weekDays[weekDays.length - 1]

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    void (async () => {
      try {
        const result = await tripsApi.list({
          from: toApiDate(rangeFrom),
          to: toApiDate(rangeTo),
          vehicleId: vehicleId || undefined,
          technicianUserId: technicianUserId || undefined,
          limit: 100,
        })
        if (!cancelled) setTrips(result.data)
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "Falha ao carregar viagens."))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
    // rangeFrom/rangeTo are derived from anchor+view each render; keying on
    // their ISO date values (not the Date objects) avoids re-fetching on
    // every render from a new-but-equal Date instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeOrganizationId,
    toApiDate(rangeFrom),
    toApiDate(rangeTo),
    vehicleId,
    technicianUserId,
  ])

  const visibleTrips = showCancelled
    ? trips
    : trips.filter((t) => t.status !== "Cancelada")

  const tripsForDay = (day: Date) =>
    visibleTrips.filter((t) => tripOccursOnDay(t.departureAt, t.returnAt, day))

  const goToday = () => setAnchor(new Date())
  const goPrev = () =>
    setAnchor((a) => (view === "month" ? addMonths(a, -1) : addDays(a, -7)))
  const goNext = () =>
    setAnchor((a) => (view === "month" ? addMonths(a, 1) : addDays(a, 7)))

  const label =
    view === "month"
      ? new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(
          anchor,
        )
      : `${new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(startOfWeek(anchor))} – ${new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(weekDays[6])}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendário de Viagens</h1>
          <p className="text-muted-foreground">
            Agenda visual das viagens da organização ativa.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/viagens">
            <ListIcon className="mr-2 size-4" />
            Lista
          </Link>
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircleIcon className="size-4" />
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon-sm" onClick={goPrev}>
                <ChevronLeftIcon className="size-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToday}>
                Hoje
              </Button>
              <Button variant="outline" size="icon-sm" onClick={goNext}>
                <ChevronRightIcon className="size-4" />
              </Button>
              <CardTitle className="ml-2 capitalize">{label}</CardTitle>
            </div>
            <div className="flex items-center gap-1 rounded-md border p-1">
              {(["month", "week"] as const).map((mode) => (
                <Button
                  key={mode}
                  size="sm"
                  variant={view === mode ? "secondary" : "ghost"}
                  onClick={() => setView(mode)}
                >
                  {mode === "month" ? "Mês" : "Semana"}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canManage && (
              <>
                <select
                  className="h-9 rounded-md border bg-background px-3 text-sm"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                >
                  <option value="">Todos os veículos</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.model}
                    </option>
                  ))}
                </select>
                <select
                  className="h-9 rounded-md border bg-background px-3 text-sm"
                  value={technicianUserId}
                  onChange={(e) => setTechnicianUserId(e.target.value)}
                >
                  <option value="">Todos os técnicos</option>
                  {technicians.map((t) => (
                    <option key={t.userId} value={t.userId}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </>
            )}
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={showCancelled}
                onChange={(e) => setShowCancelled(e.target.checked)}
              />
              Exibir canceladas
            </label>
            <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
              {(["Agendada", "EmExecucao", "Concluida", "Cancelada"] as const).map(
                (status) => (
                  <span key={status} className="flex items-center gap-1">
                    <span className={`size-2 rounded-full ${STATUS_DOT[status]}`} />
                    {STATUS_LABEL[status]}
                  </span>
                ),
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" />
              Carregando...
            </div>
          ) : view === "month" ? (
            <div className="overflow-hidden rounded-lg border">
              <div className="grid grid-cols-7 border-b bg-muted/50 text-xs font-medium text-muted-foreground">
                {WEEKDAY_LABELS_SHORT.map((label) => (
                  <div key={label} className="px-2 py-2 text-center">
                    {label}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthGrid.flat().map((day, i) => {
                  const dayTrips = tripsForDay(day)
                  const isToday = isSameDay(day, new Date())
                  return (
                    <div
                      key={i}
                      className={`min-h-28 border-b border-r p-1 last:border-r-0 ${
                        !isSameMonth(day, anchor) ? "bg-muted/20" : ""
                      }`}
                    >
                      <span
                        className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${
                          isToday
                            ? "bg-primary font-medium text-primary-foreground"
                            : isSameMonth(day, anchor)
                              ? "text-foreground"
                              : "text-muted-foreground"
                        }`}
                      >
                        {day.getDate()}
                      </span>
                      <div className="mt-1 max-h-24 space-y-0.5 overflow-y-auto">
                        {dayTrips.map((trip) => (
                          <TripChip key={trip.id} trip={trip} />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <div className="grid grid-cols-7">
                {weekDays.map((day) => {
                  const dayTrips = tripsForDay(day)
                  const isToday = isSameDay(day, new Date())
                  return (
                    <div key={day.toISOString()} className="border-r last:border-r-0">
                      <div
                        className={`border-b bg-muted/50 px-2 py-2 text-center text-xs font-medium ${
                          isToday ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {WEEKDAY_LABELS_SHORT[day.getDay()]}{" "}
                        <span className="text-foreground">{day.getDate()}</span>
                      </div>
                      <div className="max-h-96 space-y-0.5 overflow-y-auto p-1">
                        {dayTrips.length === 0 ? (
                          <p className="px-1.5 py-1 text-xs text-muted-foreground/60">
                            —
                          </p>
                        ) : (
                          dayTrips.map((trip) => <TripChip key={trip.id} trip={trip} />)
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default PageTravelCalendar
