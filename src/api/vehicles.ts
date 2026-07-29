import { client } from "./client";
import type { Vehicle, VehicleStatus } from "@/types/vehicle";

export const vehiclesApi = {
  async list(status?: VehicleStatus): Promise<Vehicle[]> {
    const query = status ? `?status=${status}` : "";
    return client.get<Vehicle[]>(`/vehicles/${query}`);
  },
};

export default vehiclesApi;
