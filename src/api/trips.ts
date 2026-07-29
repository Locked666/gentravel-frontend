import { client } from "./client";
import type {
  CreateTripPayload,
  ListTripsFilter,
  PaginatedTrips,
  Trip,
  TripTechnician,
  UpdateTripPatch,
} from "@/types/trip";

function toQueryString(filter: ListTripsFilter): string {
  const params = new URLSearchParams();
  if (filter.from) params.set("from", filter.from);
  if (filter.to) params.set("to", filter.to);
  if (filter.vehicleId) params.set("vehicleId", filter.vehicleId);
  if (filter.entityId) params.set("entityId", filter.entityId);
  if (filter.technicianUserId) params.set("technicianUserId", filter.technicianUserId);
  if (filter.status) params.set("status", filter.status);
  if (filter.search) params.set("search", filter.search);
  if (filter.page) params.set("page", String(filter.page));
  if (filter.limit) params.set("limit", String(filter.limit));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const tripsApi = {
  async list(filter: ListTripsFilter = {}): Promise<PaginatedTrips> {
    return client.get<PaginatedTrips>(`/trips/${toQueryString(filter)}`);
  },

  async getById(id: string): Promise<Trip> {
    return client.get<Trip>(`/trips/${id}`);
  },

  async create(input: CreateTripPayload): Promise<Trip> {
    return client.post<Trip>("/trips/", input);
  },

  async update(id: string, input: UpdateTripPatch): Promise<Trip> {
    return client.put<Trip>(`/trips/${id}`, input);
  },

  async checkIn(id: string, technicianUserId?: string): Promise<TripTechnician> {
    return client.post<TripTechnician>(
      `/trips/${id}/checkin`,
      technicianUserId ? { technicianUserId } : undefined,
    );
  },

  async registerFinalKm(id: string, endKm: number): Promise<Trip> {
    return client.request<Trip>(`/trips/${id}/final-km`, {
      method: "PATCH",
      body: JSON.stringify({ endKm }),
    });
  },

  async complete(id: string, noEffectiveParticipation = false): Promise<Trip> {
    return client.post<Trip>(`/trips/${id}/complete`, {
      noEffectiveParticipation,
    });
  },

  async cancel(id: string, reason?: string): Promise<Trip> {
    return client.post<Trip>(`/trips/${id}/cancel`, reason ? { reason } : undefined);
  },
};

export default tripsApi;
