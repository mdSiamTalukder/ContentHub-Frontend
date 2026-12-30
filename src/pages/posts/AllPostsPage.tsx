import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, FilePlus2, FileText, Image as ImageIcon, Pencil, Search as SearchIcon, Tags, Trash2 } from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import DataTable from "../../components/ui/DataTable";
import type { DataTableColumn } from "../../components/ui/DataTable";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SearchInput from "../../components/ui/SearchInput";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { postService } from "../../services/postService";
import { categoryService } from "../../services/categoryService";
import type { Post } from "../../types";
import { formatDate, resolveImageUrl } from "../../utils/format";
import { getApiErrorMessage } from "../../utils/error";

function PostThumbnail({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false);
  const [prevPhoto, setPrevPhoto] = useState(post.photo);
  const src = resolveImageUrl(post.photo);

  if (post.photo !== prevPhoto) {
    setPrevPhoto(post.photo);
    setFailed(false);
  }

  if (!src || failed) {
    return (
      <span className="flex h-11 w-14 items-center justify-center rounded-lg border border-line bg-page text-slate-400">
        <ImageIcon size={16} />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      className="h-11 w-14 rounded-lg border border-line object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function AllPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [categoryNames, setCategoryNames] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }

  useEffect(() => {
    let cancelled = false;

    categoryService
      .getAll()
      .then((list) => {
        if (!cancelled) setCategoryNames(list.map((item) => item.name));
      })
      .catch(() => {
        if (!cancelled) setCategoryNames([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    postService
      .getAll(categoryFilter === "all" ? undefined : { category: categoryFilter })
      .then((list) => {
        if (!cancelled) {
          setPosts(list);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Unable to load posts."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, categoryFilter]);

  function handleCategoryFilterChange(value: string) {
    setCategoryFilter(value);
    setLoading(true);
    setError(null);
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return posts.filter((post) => {
      return (
        !term ||
        post.title.toLowerCase().includes(term) ||
        (post.username ?? "").toLowerCase().includes(term)
      );
    });
  }, [posts, query]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await postService.remove(deleteTarget._id);
      setDeleteTarget(null);
      setReloadKey((value) => value + 1);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Unable to delete the post."));
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<Post>[] = [
    {
      key: "thumbnail",
      header: "Image",
      cell: (post) => <PostThumbnail post={post} />,
      className: "w-20",
    },
    {
      key: "title",
      header: "Title",
      cell: (post) => (
        <span className="line-clamp-2 max-w-[260px] font-medium text-slate-900">
          {post.title}
        </span>
      ),
    },
    {
      key: "author",
      header: "Author",
      cell: (post) => post.username || "—",
    },
    {
      key: "category",
      header: "Category",
      cell: (post) =>
        post.category && post.category.length > 0 ? (
          <span className="inline-flex items-center rounded-full border border-line bg-side px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {post.category.join(", ")}
          </span>
        ) : (
          <span className="text-slate-400">Uncategorized</span>
        ),
    },
    {
      key: "created",
      header: "Created",
      cell: (post) => formatDate(post.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      cell: (post) => (
        <div className="flex items-center justify-end gap-1.5">
          <Link
            to={`/posts/${post._id}`}
            title="View post"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-slate-600 hover:bg-page hover:text-slate-900"
          >
            <Eye size={15} />
          </Link>
          <Link
            to={`/posts/${post._id}/edit`}
            title="Edit post"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-slate-600 hover:bg-page hover:text-slate-900"
          >
            <Pencil size={15} />
          </Link>
          <button
            type="button"
            title="Delete post"
            onClick={() => setDeleteTarget(post)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-red-600 hover:bg-red-50"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  const hasFilters = query.trim().length > 0 || categoryFilter !== "all";

  return (
    <div>
      <PageHeader
        title="All Posts"
        description="Browse, search, and manage every post in ContentHub."
        actions={
          <PrimaryButton to="/posts/create">
            <FilePlus2 size={16} />
            Create New Post
          </PrimaryButton>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by title or author…"
          label="Search posts"
        />
        <div className="flex items-center gap-2">
          <Tags size={16} className="text-slate-400" />
          <label htmlFor="category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="category-filter"
            value={categoryFilter}
            onChange={(event) => handleCategoryFilterChange(event.target.value)}
            className="w-full cursor-pointer rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25 sm:w-auto"
          >
            <option value="all">All categories</option>
            {categoryNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      {loading && (
        <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
          Loading posts…
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-line bg-white">
          <EmptyState
            icon={<SearchIcon size={22} />}
            title="Posts could not be loaded"
            description={error}
            action={
              <SecondaryButton variant="outline" onClick={retry}>
                Try again
              </SecondaryButton>
            }
          />
        </div>
      )}

      {!loading && !error && (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(post) => post._id}
          empty={
            hasFilters ? (
              <div className="rounded-lg border border-line bg-white">
                <EmptyState
                  icon={<SearchIcon size={22} />}
                  title="No posts match your filters"
                  description="Try a different search term or category."
                  action={
                    <SecondaryButton
                      variant="outline"
                      onClick={() => {
                        setQuery("");
                        if (categoryFilter !== "all") handleCategoryFilterChange("all");
                      }}
                    >
                      Clear filters
                    </SecondaryButton>
                  }
                />
              </div>
            ) : (
              <div className="rounded-lg border border-line bg-white">
                <EmptyState
                  icon={<FileText size={22} />}
                  title="No posts yet"
                  description="Create your first post to get started."
                  action={
                    <PrimaryButton to="/posts/create">
                      <FilePlus2 size={16} />
                      Create New Post
                    </PrimaryButton>
                  }
                />
              </div>
            )
          }
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete post"
        message={`Are you sure you want to delete “${deleteTarget?.title ?? ""}”?`}
        confirmLabel="Delete post"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
