import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { organizationsApi } from '@/api/organizations';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Building2Icon,
  PlusIcon,
  UserPlusIcon,
  CheckIcon,
  Loader2Icon,
  AlertCircleIcon,
  GlobeIcon
} from 'lucide-react';

export function Organizations() {
  const {
    organizations,
    activeOrganizationId,
    switchOrganization,
    loadOrganizations,
  } = useAuth();

  // Create Org Form State
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [logo, setLogo] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Invite Member Form State
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [inviteOrgId, setInviteOrgId] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [isInviting, setIsInviting] = useState(false);

  // Slug generator/auto-fill from Name
  const handleNameChange = (val: string) => {
    setName(val);
    const autoSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // remove non-alphanumeric except space/hyphen
      .replace(/[\s_]+/g, '-')   // replace spaces/underscores with hyphen
      .replace(/-+/g, '-');      // collapse multiple hyphens
    setSlug(autoSlug);
  };

  const handleCreateOrg = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (name.length < 2 || name.length > 100) {
      setCreateError('O nome deve conter entre 2 e 100 caracteres.');
      return;
    }

    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(slug)) {
      setCreateError('Slug inválido. Use apenas letras minúsculas, números e hífens.');
      return;
    }

    setIsCreating(true);

    try {
      await organizationsApi.create({
        name: name.trim(),
        slug: slug.trim(),
        logo: logo.trim() || undefined,
      });
      setName('');
      setSlug('');
      setLogo('');
      await loadOrganizations();
    } catch (err: any) {
      setCreateError(err.message || 'Falha ao criar organização.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleInviteMember = async (e: FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    setInviteSuccess(false);

    const targetOrgId = inviteOrgId || activeOrganizationId;
    if (!targetOrgId) {
      setInviteError('Selecione uma organização ou defina uma organização ativa.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail.trim())) {
      setInviteError('Insira um e-mail válido.');
      return;
    }

    setIsInviting(true);

    try {
      await organizationsApi.invite({
        email: inviteEmail.trim().toLowerCase(),
        role: inviteRole.toUpperCase() as any,
        organizationId: targetOrgId,
      });
      setInviteEmail('');
      setInviteSuccess(true);
    } catch (err: any) {
      setInviteError(err.message || 'Falha ao enviar convite.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleSwitch = async (id: string) => {
    try {
      await switchOrganization(id);
    } catch (err) {
      console.error('Erro ao alternar organização:', err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Organizações</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Gerencie os tenants, crie novas organizações e convide colaboradores.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Organization List & Switcher */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border bg-card/60 backdrop-blur shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Building2Icon className="size-5 text-primary" />
                Minhas Organizações
              </CardTitle>
              <CardDescription>
                Lista das organizações que você é membro. A ativa recebe chamadas tenant-aware.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {organizations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed rounded-lg bg-muted/20">
                  <Building2Icon className="size-10 text-muted-foreground/60 mb-3" />
                  <p className="font-semibold text-foreground text-sm">Nenhuma organização encontrada</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Crie uma organização ao lado para começar.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {organizations.map((org) => {
                    const isActive = org.id === activeOrganizationId;
                    return (
                      <div
                        key={org.id}
                        onClick={() => !isActive && handleSwitch(org.id)}
                        className={`group relative flex flex-col justify-between p-4 rounded-xl border transition-all duration-200 cursor-pointer ${isActive
                            ? 'bg-primary/5 border-primary shadow-sm'
                            : 'bg-background hover:bg-muted/30 border-border'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`flex aspect-square size-10 items-center justify-center rounded-lg border ${isActive ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-muted/40 text-muted-foreground'
                            }`}>
                            {org.logo ? (
                              <img src={org.logo} alt={org.name} className="size-full object-cover rounded-lg" />
                            ) : (
                              <Building2Icon className="size-5" />
                            )}
                          </div>
                          <div className="space-y-0.5">
                            <p className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                              {org.name}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <GlobeIcon className="size-3" />
                              slug: {org.slug}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-border/60">
                          <span className="text-muted-foreground capitalize">
                            Cargo: <strong>{org.role.toLowerCase()}</strong>
                          </span>

                          {isActive ? (
                            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                              <CheckIcon className="size-3" /> Ativa
                            </span>
                          ) : (
                            <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                              Alternar para esta
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invitation Form Card */}
          <Card className="border-border bg-card/60 backdrop-blur shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <UserPlusIcon className="size-5 text-primary" />
                Convidar Novo Membro
              </CardTitle>
              <CardDescription>
                Adicione colaboradores para as suas organizações corporativas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInviteMember} className="space-y-4">
                {inviteError && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
                    <AlertCircleIcon className="size-5 shrink-0" />
                    <p>{inviteError}</p>
                  </div>
                )}

                {inviteSuccess && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/10 text-emerald-500 text-sm border border-emerald-500/20">
                    <CheckIcon className="size-5 shrink-0" />
                    <p>Convite enviado com sucesso para o colaborador!</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Organização Destino
                    </label>
                    <select
                      value={inviteOrgId}
                      onChange={(e) => setInviteOrgId(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="">Ativa Atualmente ({
                        organizations.find(o => o.id === activeOrganizationId)?.name || 'Nenhuma'
                      })</option>
                      {organizations
                        .filter(o => o.role === 'owner' || o.role === 'admin')
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Cargo (Role)
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as any)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="member">Membro (Colaborador)</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    E-mail do Colaborador
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="colaborador@empresa.com"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      disabled={isInviting}
                      className="bg-background/50"
                    />
                    <Button type="submit" disabled={isInviting} className="cursor-pointer font-semibold">
                      {isInviting ? (
                        <Loader2Icon className="size-4 animate-spin" />
                      ) : (
                        'Convidar'
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Create Organization Card */}
        <div className="space-y-6">
          <Card className="border-border bg-card/60 backdrop-blur shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <PlusIcon className="size-5 text-primary" />
                Criar Organização
              </CardTitle>
              <CardDescription>
                Crie um novo tenant de viagens corporativas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateOrg} className="space-y-4">
                {createError && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
                    <AlertCircleIcon className="size-5 shrink-0" />
                    <p>{createError}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="orgName">
                    Nome da Organização
                  </label>
                  <Input
                    id="orgName"
                    type="text"
                    placeholder="Minha Empresa S/A"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    disabled={isCreating}
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="orgSlug">
                    Slug da Organização
                  </label>
                  <Input
                    id="orgSlug"
                    type="text"
                    placeholder="minha-empresa-sa"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    disabled={isCreating}
                    className="bg-background/50 font-mono text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Exclusivo para URL. Apenas minúsculas, números e hífens.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="orgLogo">
                    URL do Logo (Opcional)
                  </label>
                  <Input
                    id="orgLogo"
                    type="url"
                    placeholder="https://exemplo.com/logo.png"
                    value={logo}
                    onChange={(e) => setLogo(e.target.value)}
                    disabled={isCreating}
                    className="bg-background/50"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isCreating}
                  className="w-full cursor-pointer font-semibold shadow-md shadow-primary/10"
                >
                  {isCreating ? (
                    <>
                      <Loader2Icon className="mr-2 size-4 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    'Criar Organização'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Organizations;
