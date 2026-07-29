export type EntityType = "CM" | "PM" | "SAAE" | "CONSORCIO";

export interface Entity {
  id: string;
  name: string;
  isActive: boolean;
  organizationId: string;
  type: EntityType;
  address: {
    street: string;
    number: string;
    complement?: string | null;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  phone: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EntityInput {
  name: string;
  isActive: boolean;
  type: EntityType;
  address: {
    street: string;
    number: string;
    complement?: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  phone: string;
  email: string;
}
