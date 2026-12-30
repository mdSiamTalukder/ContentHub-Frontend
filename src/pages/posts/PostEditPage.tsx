import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Save, Trash2 } from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import ImageUpload from "../../components/ui/ImageUpload";
import PageHeader from "../../components/ui/PageHeader";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { postService } from "../../services/postService";
import { uploadService } from "../../services/uploadService";
import { categoryService } from "../../services/categoryService";
import { getApiErrorMessage } from "../../utils/error";
import { resolveImageUrl } from "../../utils/format";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function PostEditPage() {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<{
    title: string;
    body: string;
    category: string[];
    photo: string;
    username: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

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
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [postCategories, setPostCategories] = useState<string[]>([]);
  const [apiCategories, setApiCategories] = useState<string[]>([]);

  const previewRef = useRef<string | null>(null);

  function retry() {
    setLoading(true);
    setLoadError(null);
    setReloadKey((value) => value + 1);
  }

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;

    postService
      .getById(postId)
      .then((data) => {
        if (cancelled) return;
        setPost({
          title: data.title,
          body: data.body,
          category: data.category ?? [],
          photo: data.photo,
          username: data.username,
        });
        setTitle(data.title);
        setBody(data.body);
        setCategory(data.category && data.category.length > 0 ? data.category[0] : "");
        setPhoto(data.photo || null);
        setPreviewUrl(resolveImageUrl(data.photo));
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(getApiErrorMessage(err, "Unable to load the post."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [postId, reloadKey]);

  useEffect(() => {
    postService
      .getAll()
      .then((posts) => {
        const names = new Set<string>();
        posts.forEach((item) => {
          (item.category ?? []).forEach((name) => {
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
    if (post && post.category) {
      post.category.forEach((name) => {
        if (name) names.add(name);
      });
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [postCategories, apiCategories, post]);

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
    setSuccessMessage(null);

    const errors: { title?: string; body?: string; photo?: string } = {};
    if (!title.trim()) errors.title = "Enter a post title.";
    if (!body.trim()) errors.body = "Write the post body.";
    if (!photo) {
      errors.photo = uploading
        ? "Wait for the image upload to finish."
        : "A featured image is required.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const updated = await postService.update(postId as string, {
        title: title.trim(),
        body,
        category: category ? [category] : [],
        photo: photo ?? post?.photo,
      });
      setPost({
        title: updated.title,
        body: updated.body,
        category: updated.category ?? [],
        photo: updated.photo,
        username: updated.username,
      });
      setSuccessMessage("Changes saved successfully.");
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Unable to save changes."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!postId) return;
    setDeleting(true);
    try {
      await postService.remove(postId);
      navigate("/posts", { replace: true });
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Unable to delete the post."));
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
        Loading post…
      </div>
    );
  }

  if (loadError || !post) {
    return (
      <div className="rounded-lg border border-line bg-white">
        <EmptyState
          title="Post not found"
          description={loadError ?? "This post does not exist or could not be loaded."}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <SecondaryButton variant="outline" onClick={retry}>
                Try again
              </SecondaryButton>
              <SecondaryButton to="/posts" variant="outline">
                <ArrowLeft size={16} />
                Back to posts
              </SecondaryButton>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Edit Post"
        description="Update the post content, category, or featured image."
        actions={
          <SecondaryButton variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={16} />
            Delete Post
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

      {successMessage && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          <Check size={16} />
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="rounded-lg border border-line bg-white p-5">
          <label htmlFor="edit-title" className="mb-1.5 block text-sm font-medium text-slate-700">
            Post title<span className="ml-1 text-red-500">*</span>
          </label>
          <input
            id="edit-title"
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
            <label htmlFor="edit-body" className="block text-sm font-medium text-slate-700">
              Body<span className="ml-1 text-red-500">*</span>
            </label>
            <span className="text-xs text-slate-400">{body.length} characters</span>
          </div>
          <textarea
            id="edit-body"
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
              htmlFor="edit-category"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="edit-category"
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
            <p className="mt-2 text-xs text-slate-500">
              Saving replaces the category list with the selected value.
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
          <SecondaryButton to={`/posts/${postId ?? ""}`} variant="outline">
            <ArrowLeft size={16} />
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" loading={submitting || uploading}>
            <Save size={16} />
            {submitting ? "Saving…" : "Save Changes"}
          </PrimaryButton>
        </div>
      </form>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete post"
        message={`Are you sure you want to delete “${title}”?`}
        confirmLabel="Delete post"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
