import api from "./api";
import type { UploadResponse } from "../types";

export const uploadService = {
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("image", file);
    const { data } = await api.post<UploadResponse>("/upload", formData);
    return data.imageUrl;
  },
};
