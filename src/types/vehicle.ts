export type VehicleStatus = "ativo" | "inativo" | "manutencao";

export interface Vehicle {
  id: string;
  organizationId: string;
  plate: string;
  model: string;
  type: string;
  status: VehicleStatus;
}
