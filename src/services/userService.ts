import api from "./api";
import type { UpdateUserPayload, User, UserResponse } from "../types";

export const userService = {
  async getAll(): Promise<User[]> {
    const { data } = await api.get<User[]>("/users/");
    return data;
  },

  async update(userId: string, payload: UpdateUserPayload): Promise<User> {
    const { data } = await api.put<UserResponse>(`/users/${userId}`, payload);
    return data.user;
  },

  async remove(userId: string): Promise<void> {
    await api.delete(`/users/${userId}`);
  },
};
