import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useAuth } from "@/hooks/use-auth"
import { entitiesApi } from "@/api/entities"
import type { Entity, EntityInput, EntityType } from "@/types/entity"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertCircleIcon,
  CheckIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

const emptyForm: EntityInput = {
  name: "",
  isActive: true,
  type: "CM",
  address: {
    street: "",
    number: "",
    complement: "",
    city: "",
    state: "",
    country: "Brasil",
    zipCode: "",
  },
  phone: "",
  email: "",
}

const addressFallback = {
  street: "",
  number: "",
  complement: "",
  city: "",
  state: "",
  country: "Brasil",
  zipCode: "",
}

function formatAddress(address?: Entity["address"]) {
  if (!address) return "Endereço não informado"

  const parts = [address.street, address.number, address.city, address.state]
    .filter(Boolean)
    .join(" ")

  return parts || "Endereço não informado"
}

export function Entities() {
  const { activeOrganizationId } = useAuth()
  const [entities, setEntities] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<EntityInput>(emptyForm)

  const entityTypes: EntityType[] = useMemo(
    () => ["CM", "PM", "SAAE", "CONSORCIO"],
    []
  )

  useEffect(() => {
    const fetchEntities = async () => {
      setLoading(true)
      setError(null)
      try {
        setEntities(await entitiesApi.list())
      } catch (err: any) {
        setError(err.message || "Falha ao carregar entidades.")
      } finally {
        setLoading(false)
      }
    }

    void fetchEntities()
  }, [activeOrganizationId])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      if (editingId) {
        const updated = await entitiesApi.update(editingId, form)
        setEntities((current) =>
          current.map((entity) => (entity.id === editingId ? updated : entity))
        )
        setSuccess("Entidade atualizada.")
      } else {
        const created = await entitiesApi.create(form)
        setEntities((current) => [created, ...current])
        setSuccess("Entidade criada.")
      }
      resetForm()
    } catch (err: any) {
      setError(err.message || "Falha ao salvar entidade.")
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (entity: Entity) => {
    setEditingId(entity.id)
    setForm({
      name: entity.name,
      isActive: entity.isActive,
      type: entity.type,
      address: {
        street: entity.address?.street ?? "",
        number: entity.address?.number ?? "",
        complement: entity.address?.complement ?? "",
        city: entity.address?.city ?? "",
        state: entity.address?.state ?? "",
        country: entity.address?.country ?? "Brasil",
        zipCode: entity.address?.zipCode ?? "",
      },
      phone: entity.phone,
      email: entity.email,
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir esta entidade?")) return
    setSaving(true)
    setError(null)
    try {
      await entitiesApi.remove(id)
      setEntities((current) => current.filter((entity) => entity.id !== id))
      if (editingId === id) resetForm()
      setSuccess("Entidade excluída.")
    } catch (err: any) {
      setError(err.message || "Falha ao excluir entidade.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Entities</h1>
        <p className="text-muted-foreground">
          Gerencie o cadastro de entidades da organização ativa.
        </p>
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

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Lista de entidades</CardTitle>
            <CardDescription>Dados carregados da API do backend.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2Icon className="size-4 animate-spin" />
                Carregando...
              </div>
            ) : entities.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                Nenhuma entidade cadastrada.
              </div>
            ) : (
              <div className="grid gap-3">
                {entities.map((entity) => (
                  <div key={entity.id} className="rounded-xl border p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{entity.name}</h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              entity.isActive
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {entity.isActive ? "Ativa" : "Inativa"}
                          </span>
                          <span className="rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                            {entity.type}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatAddress(entity.address)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {entity.email} · {entity.phone}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(entity)}
                        >
                          <PencilIcon className="mr-2 size-4" />
                          Editar
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(entity.id)}
                          disabled={saving}
                        >
                          <Trash2Icon className="mr-2 size-4" />
                          Excluir
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlusIcon className="size-5" />
              {editingId ? "Editar entidade" : "Nova entidade"}
            </CardTitle>
            <CardDescription>
              Cadastro completo com endereço e contatos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input
                placeholder="Nome"
                value={form.name}
                onChange={(e) =>
                  setForm((c) => ({ ...c, name: e.target.value }))
                }
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="E-mail"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, email: e.target.value }))
                  }
                  required
                />
                <Input
                  placeholder="Telefone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((c) => ({ ...c, phone: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Rua"
                  value={form.address?.street ?? ""}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      address: {
                        ...(c.address ?? addressFallback),
                        street: e.target.value,
                      },
                    }))
                  }
                  required
                />
                <Input
                  placeholder="Número"
                  value={form.address?.number ?? ""}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      address: {
                        ...(c.address ?? addressFallback),
                        number: e.target.value,
                      },
                    }))
                  }
                  required
                />
              </div>
              <Input
                placeholder="Complemento"
                value={form.address?.complement || ""}
                onChange={(e) =>
                  setForm((c) => ({
                    ...c,
                    address: {
                      ...(c.address ?? addressFallback),
                      complement: e.target.value,
                    },
                  }))
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Cidade"
                  value={form.address?.city ?? ""}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      address: {
                        ...(c.address ?? addressFallback),
                        city: e.target.value,
                      },
                    }))
                  }
                  required
                />
                <Input
                  placeholder="Estado"
                  value={form.address?.state ?? ""}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      address: {
                        ...(c.address ?? addressFallback),
                        state: e.target.value,
                      },
                    }))
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="País"
                  value={form.address?.country ?? "Brasil"}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      address: {
                        ...(c.address ?? addressFallback),
                        country: e.target.value,
                      },
                    }))
                  }
                  required
                />
                <Input
                  placeholder="CEP"
                  value={form.address?.zipCode ?? ""}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      address: {
                        ...(c.address ?? addressFallback),
                        zipCode: e.target.value,
                      },
                    }))
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  value={form.type}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      type: e.target.value as EntityType,
                    }))
                  }
                >
                  {entityTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  value={form.isActive ? "true" : "false"}
                  onChange={(e) =>
                    setForm((c) => ({
                      ...c,
                      isActive: e.target.value === "true",
                    }))
                  }
                >
                  <option value="true">Ativa</option>
                  <option value="false">Inativa</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? (
                    <Loader2Icon className="mr-2 size-4 animate-spin" />
                  ) : null}
                  {editingId ? "Salvar alterações" : "Criar entidade"}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancelar
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Entities
