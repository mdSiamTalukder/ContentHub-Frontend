import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Image as ImageIcon,
  Pencil,
  Tag,
  Trash2,
  UserRound,
} from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { useAuth } from "../../context/useAuth";
import { postService } from "../../services/postService";
import type { Post } from "../../types";
import { formatDate, resolveImageUrl } from "../../utils/format";
import { getApiErrorMessage } from "../../utils/error";

function PostImage({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false);
  const [prevPhoto, setPrevPhoto] = useState(post.photo);
  const src = resolveImageUrl(post.photo);

  if (post.photo !== prevPhoto) {
    setPrevPhoto(post.photo);
    setFailed(false);
  }

  if (!src || failed) {
    return (
      <div className="flex h-56 w-full items-center justify-center rounded-lg border border-line bg-page text-slate-400 sm:h-72">
        <div className="flex flex-col items-center gap-2">
          <ImageIcon size={28} />
          <span className="text-xs">Image preview unavailable</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={post.title}
      className="h-56 w-full rounded-lg border border-line object-cover sm:h-72"
      onError={() => setFailed(true)}
    />
  );
}

export default function PostDetailsPage() {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;

    const request = isAuthenticated
      ? postService.getById(postId)
      : postService.getAll().then((list) => {
          const found = list.find((item) => item._id === postId);
          if (!found) {
            throw new Error("This post does not exist or could not be loaded.");
          }
          return found;
        });

    request
      .then((data) => {
        if (!cancelled) {
          setPost(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Unable to load the post."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [postId, reloadKey, isAuthenticated]);

  async function handleDelete() {
    if (!postId) return;
    setDeleting(true);
    setActionError(null);
    try {
      await postService.remove(postId);
      navigate("/posts", { replace: true });
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Unable to delete the post."));
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
        Loading post…
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-4xl rounded-lg border border-line bg-white">
        <EmptyState
          icon={<ImageIcon size={22} />}
          title="Post not found"
          description={error ?? "This post does not exist or could not be loaded."}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <SecondaryButton variant="outline" onClick={retry}>
                Try again
              </SecondaryButton>
              <SecondaryButton
                to={isAuthenticated ? "/posts" : "/"}
                variant="outline"
              >
                <ArrowLeft size={16} />
                {isAuthenticated ? "Back to posts" : "Explore posts"}
              </SecondaryButton>
            </div>
          }
        />
      </div>
    );
  }

  const isOwner = isAuthenticated && user?.username === post.username;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            to={isAuthenticated ? "/posts" : "/"}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft size={15} />
            {isAuthenticated ? "All Posts" : "Explore Posts"}
          </Link>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{post.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <UserRound size={15} />
              {post.username || "Unknown author"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} />
              {formatDate(post.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Tag size={15} />
              {post.category && post.category.length > 0
                ? post.category.join(", ")
                : "Uncategorized"}
            </span>
          </div>
        </div>

        {isOwner && (
          <div className="flex shrink-0 flex-wrap gap-3">
            <SecondaryButton to={`/posts/${post._id}/edit`} variant="outline">
              <Pencil size={16} />
              Edit
            </SecondaryButton>
            <SecondaryButton variant="danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={16} />
              Delete
            </SecondaryButton>
          </div>
        )}
      </div>

      {actionError && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      <div className="space-y-6 rounded-lg border border-line bg-white p-5 sm:p-6">
        <PostImage post={post} />

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Post information
          </p>
          <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-side px-4 py-3">
              <dt className="text-xs font-medium text-slate-500">Title</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{post.title}</dd>
            </div>
            <div className="rounded-lg border border-line bg-side px-4 py-3">
              <dt className="text-xs font-medium text-slate-500">Author</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {post.username || "—"}
              </dd>
            </div>
            <div className="rounded-lg border border-line bg-side px-4 py-3">
              <dt className="text-xs font-medium text-slate-500">Created</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(post.createdAt)}
              </dd>
            </div>
            <div className="rounded-lg border border-line bg-side px-4 py-3">
              <dt className="text-xs font-medium text-slate-500">Last updated</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(post.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="border-t border-line pt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Body</p>
          <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {post.body}
          </div>
        </div>

        {isOwner && (
          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <PrimaryButton to={`/posts/${post._id}/edit`}>
              <Pencil size={16} />
              Edit Post
            </PrimaryButton>
            <SecondaryButton variant="danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={16} />
              Delete Post
            </SecondaryButton>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete post"
        message={`Are you sure you want to delete “${post.title}”?`}
        confirmLabel="Delete post"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
