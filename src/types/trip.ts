export type TripType = "Tecnica" | "Administrativa" | "Capacitacao" | "Outra";
export type TripLocation = "Cliente" | "Quality";
export type TripStatus = "Agendada" | "Cancelada" | "Concluida";
export type TripEffectiveStatus = TripStatus | "EmExecucao";

export interface TripTechnician {
  id: string;
  tripId: string;
  userId: string;
  isPreScheduled: boolean;
  isEffectivelyAssigned: boolean;
  checkInAt: string | null;
  confirmedByUserId: string | null;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TripVehicle {
  id: string;
  plate: string;
  model: string;
  status: string;
}

export interface TripEntity {
  id: string;
  name: string;
  type: string;
}

export interface Trip {
  id: string;
  organizationId: string;
  entityId: string;
  vehicleId: string | null;
  departureAt: string;
  returnAt: string;
  isAllDay: boolean;
  notifyByEmail: boolean;
  type: TripType;
  location: TripLocation;
  description: string;
  startKm: number | null;
  endKm: number | null;
  status: TripStatus;
  effectiveStatus: TripEffectiveStatus;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
  entity: TripEntity;
  vehicle: TripVehicle | null;
  technicians: TripTechnician[];
}

export interface CreateTripPayload {
  entityId: string;
  vehicleId?: string;
  departureAt: string;
  returnAt: string;
  isAllDay: boolean;
  notifyByEmail: boolean;
  type: TripType;
  location: TripLocation;
  description: string;
  startKm?: number;
  technicianUserIds: string[];
}

export type UpdateTripPatch = Partial<CreateTripPayload>;

export interface ListTripsFilter {
  from?: string;
  to?: string;
  vehicleId?: string;
  entityId?: string;
  technicianUserId?: string;
  status?: TripStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTrips {
  data: Trip[];
  total: number;
  page: number;
  limit: number;
}

export interface OrganizationMember {
  userId: string;
  name: string;
  email: string;
  role: "administrador" | "gestor" | "tecnico";
}
