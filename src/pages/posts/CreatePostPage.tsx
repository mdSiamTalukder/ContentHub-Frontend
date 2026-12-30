import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Info, Send, X } from "lucide-react";
import ImageUpload from "../../components/ui/ImageUpload";
import PageHeader from "../../components/ui/PageHeader";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { useAuth } from "../../context/useAuth";
import { postService } from "../../services/postService";
import { uploadService } from "../../services/uploadService";
import { categoryService } from "../../services/categoryService";
import { getApiErrorMessage } from "../../utils/error";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ title?: string; body?: string; photo?: string }>(
    {},
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [postCategories, setPostCategories] = useState<string[]>([]);
  const [apiCategories, setApiCategories] = useState<string[]>([]);

  const previewRef = useRef<string | null>(null);

  useEffect(() => {
    postService
      .getAll()
      .then((posts) => {
        const names = new Set<string>();
        posts.forEach((post) => {
          (post.category ?? []).forEach((name) => {
            if (name) names.add(name);
          });
        });
        setPostCategories(Array.from(names).sort((a, b) => a.localeCompare(b)));
      })
      .catch(() => setPostCategories([]));
  }, []);

  useEffect(() => {
    categoryService
      .getAll()
      .then((list) => {
        setApiCategories(list.map((item) => item.name));
      })
      .catch(() => setApiCategories([]));
  }, []);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const categoryOptions = useMemo(() => {
    const names = new Set<string>(postCategories);
    apiCategories.forEach((name) => names.add(name));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [postCategories, apiCategories]);

  function handleFileSelect(file: File) {
    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image must be 5 MB or smaller.");
      return;
    }

    setImageError(null);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    setPreviewUrl(url);
    setPhoto(null);
    setUploading(true);

    uploadService
      .uploadImage(file)
      .then((imageUrl) => setPhoto(imageUrl))
      .catch((err: unknown) => {
        setImageError(getApiErrorMessage(err, "Image upload failed."));
        setPhoto(null);
      })
      .finally(() => setUploading(false));
  }

  function handleClearImage() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreviewUrl(null);
    setPhoto(null);
    setImageError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError("Your account could not be loaded. Please sign in again.");
      return;
    }

    const errors: { title?: string; body?: string; photo?: string } = {};
    if (!title.trim()) errors.title = "Enter a post title.";
    if (!body.trim()) errors.body = "Write the post body.";
    if (!photo) {
      errors.photo = uploading
        ? "Wait for the image upload to finish."
        : "Upload a featured image.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const created = await postService.create({
        title: title.trim(),
        body,
        username: user.username,
        category: category ? [category] : [],
        photo: photo as string,
      });
      navigate(`/posts/${created._id}`, { replace: true });
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Unable to publish the post."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Create Post"
        description="Write a new post, pick a category, and attach a featured image."
        actions={
          <SecondaryButton to="/posts" variant="outline">
            <X size={16} />
            Cancel
          </SecondaryButton>
        }
      />

      {formError && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="rounded-lg border border-line bg-white p-5">
          <label htmlFor="post-title" className="mb-1.5 block text-sm font-medium text-slate-700">
            Post title<span className="ml-1 text-red-500">*</span>
          </label>
          <input
            id="post-title"
            type="text"
            value={title}
            placeholder="Enter a clear, descriptive title"
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
          {fieldErrors.title && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.title}</p>
          )}
        </div>

        <div className="rounded-lg border border-line bg-white p-5">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="post-body" className="block text-sm font-medium text-slate-700">
              Body<span className="ml-1 text-red-500">*</span>
            </label>
            <span className="text-xs text-slate-400">{body.length} characters</span>
          </div>
          <textarea
            id="post-body"
            value={body}
            rows={14}
            placeholder="Write your post content here…"
            onChange={(event) => setBody(event.target.value)}
            className="w-full resize-y rounded-lg border border-line bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
          />
          {fieldErrors.body && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.body}</p>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-white p-5">
            <label
              htmlFor="post-category"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="post-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full cursor-pointer rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
            >
              <option value="">Uncategorized</option>
              {categoryOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
              <Info size={13} className="mt-0.5 shrink-0" />
              Category options are kept in this browser because the backend does not persist
              categories yet.
            </p>
          </div>

          <div className="rounded-lg border border-line bg-white p-5">
            <ImageUpload
              previewUrl={previewUrl}
              uploading={uploading}
              error={imageError || fieldErrors.photo || null}
              onFileSelect={handleFileSelect}
              onClear={handleClearImage}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
          <SecondaryButton to="/posts" variant="outline">
            <X size={16} />
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" loading={submitting || uploading}>
            <Send size={16} />
            {submitting ? "Publishing…" : "Publish"}
          </PrimaryButton>
        </div>
      </form>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
        <FileText size={13} /> Posts require a title, body, and featured image.
      </p>
    </div>
  );
}
