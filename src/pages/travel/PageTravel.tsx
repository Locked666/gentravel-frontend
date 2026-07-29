import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useAuth } from "@/hooks/use-auth"
import { tripsApi } from "@/api/trips"
import { entitiesApi } from "@/api/entities"
import { vehiclesApi } from "@/api/vehicles"
import { organizationsApi } from "@/api/organizations"
import type {
  CreateTripPayload,
  OrganizationMember,
  Trip,
  TripLocation,
  TripStatus,
  TripType,
} from "@/types/trip"
import type { Entity } from "@/types/entity"
import type { Vehicle } from "@/types/vehicle"
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/trip-status"
import { Link } from "react-router-dom"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Loader2Icon,
  MoreVerticalIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"

const PAGE_SIZE = 20

const STATUS_OPTIONS: { value: TripStatus | "todas"; label: string }[] = [
  { value: "todas", label: "Todos" },
  { value: "Agendada", label: "Agendada" },
  { value: "Concluida", label: "Concluída" },
  { value: "Cancelada", label: "Cancelada" },
]

const TRIP_TYPES: TripType[] = ["Tecnica", "Administrativa", "Capacitacao", "Outra"]
const TRIP_LOCATIONS: TripLocation[] = ["Cliente", "Quality"]

function formatPeriod(departureAt: string, returnAt: string) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
  return `${formatter.format(new Date(departureAt))} — ${formatter.format(new Date(returnAt))}`
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback
}

type TripForm = {
  entityId: string
  vehicleId: string
  isAllDay: boolean
  departureDate: string
  departureTime: string
  returnDate: string
  returnTime: string
  type: TripType
  location: TripLocation
  description: string
  startKm: string
  notifyByEmail: boolean
  technicianUserIds: string[]
}

const emptyForm: TripForm = {
  entityId: "",
  vehicleId: "",
  isAllDay: false,
  departureDate: todayIso(),
  departureTime: "08:00",
  returnDate: todayIso(),
  returnTime: "18:00",
  type: "Tecnica",
  location: "Cliente",
  description: "",
  startKm: "",
  notifyByEmail: true,
  technicianUserIds: [],
}

function buildPayload(form: TripForm): CreateTripPayload {
  const departureAt = form.isAllDay
    ? `${form.departureDate}T00:00:00`
    : `${form.departureDate}T${form.departureTime}:00`
  const returnAt = form.isAllDay
    ? `${form.returnDate}T23:59:59`
    : `${form.returnDate}T${form.returnTime}:00`

  return {
    entityId: form.entityId,
    vehicleId: form.vehicleId || undefined,
    departureAt,
    returnAt,
    isAllDay: form.isAllDay,
    notifyByEmail: form.notifyByEmail,
    type: form.type,
    location: form.location,
    description: form.description,
    startKm: form.vehicleId ? Number(form.startKm) : undefined,
    technicianUserIds: form.technicianUserIds,
  }
}

function validateForm(form: TripForm): string | null {
  if (!form.entityId) return "Selecione a entidade."
  if (!form.description.trim()) return "Descreva o motivo da viagem."
  if (form.technicianUserIds.length === 0) return "Selecione ao menos um técnico."
  if (form.vehicleId && form.startKm.trim() === "") {
    return "KM inicial é obrigatório quando um veículo é selecionado."
  }

  const departureAt = form.isAllDay
    ? `${form.departureDate}T00:00:00`
    : `${form.departureDate}T${form.departureTime}:00`
  const returnAt = form.isAllDay
    ? `${form.returnDate}T23:59:59`
    : `${form.returnDate}T${form.returnTime}:00`
  if (new Date(returnAt) < new Date(departureAt)) {
    return "A data/hora de retorno deve ser igual ou posterior à de partida."
  }
  return null
}

export function PageTravel() {
  const { activeOrganizationId, currentRole, user } = useAuth()
  const canManage = currentRole === "gestor" || currentRole === "administrador"

  const [trips, setTrips] = useState<Trip[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [actionBusyId, setActionBusyId] = useState<string | null>(null)

  const [status, setStatus] = useState<TripStatus | "todas">("todas")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [search, setSearch] = useState("")

  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<TripForm>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [entities, setEntities] = useState<Entity[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [technicians, setTechnicians] = useState<OrganizationMember[]>([])
  const [refDataLoading, setRefDataLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    const fetchTrips = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await tripsApi.list({
          page,
          limit: PAGE_SIZE,
          status: status === "todas" ? undefined : status,
          from: from || undefined,
          to: to || undefined,
          search: search || undefined,
        })
        if (!cancelled) {
          setTrips(result.data)
          setTotal(result.total)
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, "Falha ao carregar viagens."))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void fetchTrips()
    return () => {
      cancelled = true
    }
  }, [activeOrganizationId, page, status, from, to, search])

  const refreshTrip = (updated: Trip) => {
    setTrips((current) => current.map((t) => (t.id === updated.id ? updated : t)))
  }

  const openForm = async () => {
    setFormError(null)
    setForm(emptyForm)
    setFormOpen(true)
    setRefDataLoading(true)
    try {
      const [entityList, vehicleList, technicianList] = await Promise.all([
        entitiesApi.list(),
        vehiclesApi.list("ativo"),
        organizationsApi.listMembers("tecnico"),
      ])
      setEntities(entityList.filter((e) => e.isActive))
      setVehicles(vehicleList)
      setTechnicians(technicianList)
    } catch (err) {
      setFormError(errorMessage(err, "Falha ao carregar dados de apoio do formulário."))
    } finally {
      setRefDataLoading(false)
    }
  }

  const toggleTechnician = (userId: string) => {
    setForm((current) => ({
      ...current,
      technicianUserIds: current.technicianUserIds.includes(userId)
        ? current.technicianUserIds.filter((id) => id !== userId)
        : [...current.technicianUserIds, userId],
    }))
  }

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const validationError = validateForm(form)
    if (validationError) {
      setFormError(validationError)
      return
    }
    setSaving(true)
    setFormError(null)
    try {
      const created = await tripsApi.create(buildPayload(form))
      setTrips((current) => [created, ...current])
      setTotal((t) => t + 1)
      setSuccess("Viagem agendada com sucesso.")
      setFormOpen(false)
    } catch (err) {
      setFormError(errorMessage(err, "Falha ao agendar viagem."))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (trip: Trip) => {
    if (!confirm(`Cancelar a viagem "${trip.description}"?`)) return
    const reason = prompt("Motivo do cancelamento (opcional):") || undefined
    setActionBusyId(trip.id)
    setError(null)
    try {
      const updated = await tripsApi.cancel(trip.id, reason)
      refreshTrip(updated)
    } catch (err) {
      setError(errorMessage(err, "Falha ao cancelar viagem."))
    } finally {
      setActionBusyId(null)
    }
  }

  const handleCheckIn = async (trip: Trip, technicianUserId?: string) => {
    setActionBusyId(trip.id)
    setError(null)
    try {
      await tripsApi.checkIn(trip.id, technicianUserId)
      const updated = await tripsApi.getById(trip.id)
      refreshTrip(updated)
    } catch (err) {
      setError(errorMessage(err, "Falha ao confirmar check-in."))
    } finally {
      setActionBusyId(null)
    }
  }

  const handleRegisterFinalKm = async (trip: Trip) => {
    const value = prompt("KM final do veículo:")
    if (value == null || value.trim() === "") return
    const endKm = Number(value)
    if (!Number.isFinite(endKm)) return
    setActionBusyId(trip.id)
    setError(null)
    try {
      const updated = await tripsApi.registerFinalKm(trip.id, endKm)
      refreshTrip(updated)
    } catch (err) {
      setError(errorMessage(err, "Falha ao registrar KM final."))
    } finally {
      setActionBusyId(null)
    }
  }

  const handleComplete = async (trip: Trip) => {
    if (!confirm(`Concluir a viagem "${trip.description}"?`)) return
    setActionBusyId(trip.id)
    setError(null)
    try {
      let updated: Trip
      try {
        updated = await tripsApi.complete(trip.id, false)
      } catch (err) {
        const noParticipationConfirmed = confirm(
          "Nenhum técnico teve check-in efetivo nesta viagem. Confirmar conclusão sem participação efetiva?",
        )
        if (!noParticipationConfirmed) throw err
        updated = await tripsApi.complete(trip.id, true)
      }
      refreshTrip(updated)
    } catch (err) {
      setError(errorMessage(err, "Falha ao concluir viagem."))
    } finally {
      setActionBusyId(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(page * PAGE_SIZE, total)

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === form.vehicleId),
    [vehicles, form.vehicleId],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Viagens</h1>
          <p className="text-muted-foreground">
            Agenda de viagens corporativas da organização ativa.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/viagens/calendario">
              <CalendarIcon className="mr-2 size-4" />
              Calendário
            </Link>
          </Button>
          {canManage && (
            <Button onClick={() => void openForm()}>
              <PlusIcon className="mr-2 size-4" />
              Nova Viagem
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircleIcon className="size-4" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-600">
          <CheckIcon className="size-4" />
          {success}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Lista de viagens</CardTitle>
          <CardDescription>Dados carregados da API do backend.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={status}
              onChange={(e) => {
                setPage(1)
                setStatus(e.target.value as TripStatus | "todas")
              }}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={from}
                onChange={(e) => {
                  setPage(1)
                  setFrom(e.target.value)
                }}
                className="w-auto"
              />
              <span className="text-sm text-muted-foreground">a</span>
              <Input
                type="date"
                value={to}
                onChange={(e) => {
                  setPage(1)
                  setTo(e.target.value)
                }}
                className="w-auto"
              />
            </div>
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por entidade ou descrição..."
                value={search}
                onChange={(e) => {
                  setPage(1)
                  setSearch(e.target.value)
                }}
                className="pl-9"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" />
              Carregando...
            </div>
          ) : trips.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Nenhuma viagem encontrada para os filtros selecionados.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs font-medium text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Entidade / Destino</th>
                    <th className="px-4 py-3">Período</th>
                    <th className="px-4 py-3">Veículo</th>
                    <th className="px-4 py-3">Equipe</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map((trip) => {
                    const isAssignedTecnico = trip.technicians.some(
                      (t) => t.userId === user?.id,
                    )
                    const myAssignment = trip.technicians.find(
                      (t) => t.userId === user?.id,
                    )
                    const canCheckInSelf =
                      currentRole === "tecnico" &&
                      trip.effectiveStatus === "EmExecucao" &&
                      !!myAssignment &&
                      !myAssignment.checkInAt
                    const pendingOthers = trip.technicians.filter(
                      (t) => !t.checkInAt,
                    )
                    const canCheckInOthers =
                      canManage &&
                      trip.effectiveStatus === "EmExecucao" &&
                      pendingOthers.length > 0
                    const canRegisterKm =
                      trip.status === "Agendada" &&
                      !!trip.vehicleId &&
                      trip.endKm == null &&
                      (canManage || isAssignedTecnico)
                    const canComplete = canManage && trip.status === "Agendada"
                    const canCancel =
                      canManage &&
                      trip.status === "Agendada" &&
                      new Date(trip.departureAt) > new Date()
                    const busy = actionBusyId === trip.id

                    return (
                      <>
                        <tr key={trip.id} className="border-t">
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-medium uppercase tracking-wide ${STATUS_BADGE[trip.effectiveStatus]}`}
                            >
                              {STATUS_LABEL[trip.effectiveStatus]}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium">{trip.entity.name}</td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {formatPeriod(trip.departureAt, trip.returnAt)}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                            {trip.vehicle?.plate ?? "—"}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {trip.technicians.length} técnico
                            {trip.technicians.length === 1 ? "" : "s"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {canCheckInSelf && (
                                <Button
                                  size="sm"
                                  disabled={busy}
                                  onClick={() => handleCheckIn(trip)}
                                >
                                  Check-in
                                </Button>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" disabled={busy}>
                                    <MoreVerticalIcon className="size-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setExpandedId((current) =>
                                        current === trip.id ? null : trip.id,
                                      )
                                    }
                                  >
                                    Ver detalhes
                                  </DropdownMenuItem>
                                  {canCheckInOthers &&
                                    pendingOthers.map((tech) => (
                                      <DropdownMenuItem
                                        key={tech.userId}
                                        onClick={() => handleCheckIn(trip, tech.userId)}
                                      >
                                        Confirmar check-in de {tech.user.name}
                                      </DropdownMenuItem>
                                    ))}
                                  {canRegisterKm && (
                                    <DropdownMenuItem
                                      onClick={() => handleRegisterFinalKm(trip)}
                                    >
                                      Registrar KM final
                                    </DropdownMenuItem>
                                  )}
                                  {canComplete && (
                                    <DropdownMenuItem onClick={() => handleComplete(trip)}>
                                      Concluir viagem
                                    </DropdownMenuItem>
                                  )}
                                  {canCancel && (
                                    <DropdownMenuItem
                                      variant="destructive"
                                      onClick={() => handleCancel(trip)}
                                    >
                                      Cancelar viagem
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </td>
                        </tr>
                        {expandedId === trip.id && (
                          <tr className="border-t bg-muted/30">
                            <td colSpan={6} className="px-4 py-3 text-sm">
                              <p className="mb-2">{trip.description}</p>
                              <p className="text-muted-foreground">
                                Tipo: {trip.type} · Local: {trip.location}
                                {trip.startKm != null && (
                                  <> · KM inicial: {trip.startKm}</>
                                )}
                                {trip.endKm != null && <> · KM final: {trip.endKm}</>}
                              </p>
                              <p className="mt-1 text-muted-foreground">
                                Técnicos:{" "}
                                {trip.technicians
                                  .map(
                                    (t) =>
                                      `${t.user.name}${t.checkInAt ? " (check-in confirmado)" : " (pendente)"}`,
                                  )
                                  .join(", ")}
                              </p>
                            </td>
                          </tr>
                        )}
                      </>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!loading && trips.length > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Mostrando {rangeStart}-{rangeEnd} de {total} viagens
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeftIcon className="size-4" />
                </Button>
                <span>
                  Página {page} de {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRightIcon className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Agendamento de Viagem</SheetTitle>
            <SheetDescription>
              Preencha os dados abaixo para agendar uma nova viagem.
            </SheetDescription>
          </SheetHeader>

          <form className="flex flex-1 flex-col gap-4 overflow-y-auto px-4" onSubmit={handleCreateSubmit}>
            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircleIcon className="size-4 shrink-0" />
                {formError}
              </div>
            )}

            {refDataLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" />
                Carregando dados de apoio...
              </div>
            ) : (
              <>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">Entidade</span>
                  <select
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    value={form.entityId}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, entityId: e.target.value }))
                    }
                  >
                    <option value="">Selecione...</option>
                    {entities.map((entity) => (
                      <option key={entity.id} value={entity.id}>
                        {entity.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">Tipo</span>
                    <select
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                      value={form.type}
                      onChange={(e) =>
                        setForm((c) => ({ ...c, type: e.target.value as TripType }))
                      }
                    >
                      {TRIP_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">Local</span>
                    <select
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                      value={form.location}
                      onChange={(e) =>
                        setForm((c) => ({
                          ...c,
                          location: e.target.value as TripLocation,
                        }))
                      }
                    >
                      {TRIP_LOCATIONS.map((location) => (
                        <option key={location} value={location}>
                          {location}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="space-y-1 text-sm">
                  <span className="font-medium">Descrição</span>
                  <textarea
                    className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm"
                    value={form.description}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, description: e.target.value }))
                    }
                  />
                </label>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isAllDay}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, isAllDay: e.target.checked }))
                    }
                  />
                  <span className="font-medium">Dia todo</span>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">Partida</span>
                    <Input
                      type="date"
                      value={form.departureDate}
                      onChange={(e) =>
                        setForm((c) => ({ ...c, departureDate: e.target.value }))
                      }
                      required
                    />
                    {!form.isAllDay && (
                      <Input
                        type="time"
                        value={form.departureTime}
                        onChange={(e) =>
                          setForm((c) => ({ ...c, departureTime: e.target.value }))
                        }
                        required
                      />
                    )}
                  </label>
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">Retorno</span>
                    <Input
                      type="date"
                      value={form.returnDate}
                      onChange={(e) =>
                        setForm((c) => ({ ...c, returnDate: e.target.value }))
                      }
                      required
                    />
                    {!form.isAllDay && (
                      <Input
                        type="time"
                        value={form.returnTime}
                        onChange={(e) =>
                          setForm((c) => ({ ...c, returnTime: e.target.value }))
                        }
                        required
                      />
                    )}
                  </label>
                </div>

                <label className="space-y-1 text-sm">
                  <span className="font-medium">Veículo (opcional)</span>
                  <select
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    value={form.vehicleId}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, vehicleId: e.target.value, startKm: "" }))
                    }
                  >
                    <option value="">Nenhum</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.plate} — {vehicle.model}
                      </option>
                    ))}
                  </select>
                </label>

                {selectedVehicle && (
                  <label className="space-y-1 text-sm">
                    <span className="font-medium">KM inicial</span>
                    <Input
                      type="number"
                      min={0}
                      value={form.startKm}
                      onChange={(e) =>
                        setForm((c) => ({ ...c, startKm: e.target.value }))
                      }
                      required
                    />
                  </label>
                )}

                <div className="space-y-1 text-sm">
                  <span className="font-medium">Técnicos</span>
                  {technicians.length === 0 ? (
                    <p className="text-muted-foreground">
                      Nenhum técnico cadastrado nesta organização.
                    </p>
                  ) : (
                    <div className="max-h-40 space-y-1 overflow-y-auto rounded-md border p-2">
                      {technicians.map((tech) => (
                        <label
                          key={tech.userId}
                          className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-muted/50"
                        >
                          <input
                            type="checkbox"
                            checked={form.technicianUserIds.includes(tech.userId)}
                            onChange={() => toggleTechnician(tech.userId)}
                          />
                          {tech.name} <span className="text-muted-foreground">({tech.email})</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.notifyByEmail}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, notifyByEmail: e.target.checked }))
                    }
                  />
                  <span className="font-medium">Notificar técnicos por e-mail</span>
                </label>
              </>
            )}

            <SheetFooter className="px-0">
              <Button type="submit" disabled={saving || refDataLoading}>
                {saving && <Loader2Icon className="mr-2 size-4 animate-spin" />}
                Agendar viagem
              </Button>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancelar
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default PageTravel
