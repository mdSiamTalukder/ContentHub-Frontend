import api from "./api";
import type { AuthResponse, LoginPayload, MessageResponse, SignupPayload } from "../types";

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/login", payload);
    return data;
  },

  async signup(payload: SignupPayload): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>("/signup", payload);
    return data;
  },
};
