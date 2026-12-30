export interface User {
  _id: string;
  username: string;
  email: string;
  profile: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  title: string;
  body: string;
  username: string;
  category: string[];
  photo: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
}

export interface MessageResponse {
  message: string;
}

export interface PostsResponse {
  message: string;
  posts: Post[];
}

export interface PostResponse {
  message: string;
  post: Post;
}

export interface UserResponse {
  message: string;
  user: User;
}

export interface CreatePostPayload {
  title: string;
  body: string;
  username?: string;
  category: string[];
  photo: string;
}

export interface UpdatePostPayload {
  title?: string;
  body?: string;
  category?: string[];
  photo?: string;
}

export interface UpdateUserPayload {
  username?: string;
  email?: string;
  password?: string;
  profile?: string;
}

export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  path: string;
  size: number;
}

export interface UploadResponse {
  message: string;
  file: UploadedFile;
  imageUrl: string;
}

export interface CategoryResponse {
  message: string;
  category: Category;
}

export interface TokenPayload {
  userId?: string;
  iat?: number;
  exp?: number;
}
