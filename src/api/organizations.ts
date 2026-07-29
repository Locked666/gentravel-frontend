import { client } from './client';
import type { OrganizationMembership } from '@/types/auth';
import type { OrganizationMember } from '@/types/trip';

export interface CreateOrganizationInput {
  name: string;
  slug: string;
  logo?: string;
  metadata?: Record<string, unknown>;
}

export interface InviteMemberInput {
  email: string;
  role?: 'owner' | 'admin' | 'member' | 'OWNER' | 'ADMIN' | 'MEMBER';
  organizationId?: string;
  resend?: boolean;
}

export interface RemoveMemberInput {
  memberIdOrEmail: string;
  organizationId?: string;
}

export const organizationsApi = {
  // List user's organizations
  async list(): Promise<OrganizationMembership[]> {
    return client.get<OrganizationMembership[]>('/organizations/');
  },

  // Create new organization
  async create(input: CreateOrganizationInput): Promise<OrganizationMembership> {
    return client.post<OrganizationMembership>('/organizations/', input);
  },

  // Invite member
  async invite(input: InviteMemberInput): Promise<unknown> {
    return client.post<unknown>('/organizations/invite', input);
  },

  // Remove member
  async removeMember(input: RemoveMemberInput): Promise<unknown> {
    return client.post<unknown>('/organizations/remove-member', input);
  },

  // List members of the active organization (technician picker, etc.)
  async listMembers(role?: 'administrador' | 'gestor' | 'tecnico'): Promise<OrganizationMember[]> {
    const query = role ? `?role=${role}` : '';
    return client.get<OrganizationMember[]>(`/organizations/members${query}`);
  },

  // Switch organization
  async switch(organizationId: string): Promise<{ activeOrganizationId: string | null; role?: string }> {
    return client.post<{ activeOrganizationId: string | null; role?: string }>('/organizations/switch', { organizationId });
  }
};
export default organizationsApi;
