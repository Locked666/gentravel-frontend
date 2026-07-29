import { client } from "./client";
import type { Entity, EntityInput } from "@/types/entity";

export const entitiesApi = {
  async list(): Promise<Entity[]> {
    return client.get<Entity[]>("/entities/");
  },

  async create(input: EntityInput): Promise<Entity> {
    return client.post<Entity>("/entities/", input);
  },

  async update(id: string, input: Partial<EntityInput>): Promise<Entity> {
    return client.put<Entity>(`/entities/${id}`, input);
  },

  async remove(id: string): Promise<Entity> {
    return client.delete<Entity>(`/entities/${id}`);
  },
};

export default entitiesApi;
