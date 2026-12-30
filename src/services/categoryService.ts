import api from "./api";
import type { Category, CategoryResponse } from "../types";

export const categoryService = {
  async getAll(): Promise<Category[]> {
    const { data } = await api.get<Category[]>("/categories/");
    return data;
  },

  async create(name: string): Promise<Category> {
    const { data } = await api.post<CategoryResponse>("/categories/", { name });
    return data.category;
  },

  async update(categoryId: string, name: string): Promise<Category> {
    const { data } = await api.put<CategoryResponse>(`/categories/${categoryId}`, { name });
    return data.category;
  },

  async remove(categoryId: string): Promise<void> {
    await api.delete(`/categories/${categoryId}`);
  },
};
