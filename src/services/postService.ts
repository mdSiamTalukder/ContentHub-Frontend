import api from "./api";
import type {
  CreatePostPayload,
  Post,
  PostsResponse,
  PostResponse,
  UpdatePostPayload,
} from "../types";

export const postService = {
  async getAll(params?: { username?: string; category?: string }): Promise<Post[]> {
    const { data } = await api.get<PostsResponse>("/posts/", { params });
    return data.posts;
  },

  async getById(postId: string): Promise<Post> {
    const { data } = await api.get<PostResponse>(`/posts/${postId}`);
    return data.post;
  },

  async create(payload: CreatePostPayload): Promise<Post> {
    const { data } = await api.post<PostResponse>("/posts/", payload);
    return data.post;
  },

  async update(postId: string, payload: UpdatePostPayload): Promise<Post> {
    const { data } = await api.put<PostResponse>(`/posts/${postId}`, payload);
    return data.post;
  },

  async remove(postId: string): Promise<void> {
    await api.delete(`/posts/${postId}`);
  },
};
