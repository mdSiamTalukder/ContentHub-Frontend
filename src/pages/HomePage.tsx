import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Image as ImageIcon,
  Tags,
  UserRound,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import EmptyState from "../components/ui/EmptyState";
import { postService } from "../services/postService";
import { categoryService } from "../services/categoryService";
import type { Post } from "../types";
import { resolveImageUrl } from "../utils/format";
import { getApiErrorMessage } from "../utils/error";

function CardImage({ post }: { post: Post }) {
  const [failed, setFailed] = useState(false);
  const [prevPhoto, setPrevPhoto] = useState(post.photo);
  const src = resolveImageUrl(post.photo);

  if (post.photo !== prevPhoto) {
    setPrevPhoto(post.photo);
    setFailed(false);
  }

  if (!src || failed) {
    return (
      <div className="flex h-44 w-full items-center justify-center border-b border-line bg-page text-slate-400">
        <ImageIcon size={26} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={post.title}
      className="h-44 w-full border-b border-line object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function excerptOf(body: string): string {
  const clean = body.trim();
  if (clean.length <= 160) return clean;
  return `${clean.slice(0, 160).trimEnd()}…`;
}

function PostCard({ post }: { post: Post }) {
  const category =
    post.category && post.category.length > 0 ? post.category[0] : null;

  return (
    <Link
      to={`/posts/${post._id}`}
      className="flex flex-col overflow-hidden rounded-lg border border-line bg-white hover:border-brand/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <CardImage post={post} />
      <div className="flex flex-1 flex-col p-4">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-side px-2.5 py-0.5 text-xs font-medium text-slate-600">
          <Tags size={12} />
          {category ?? "Uncategorized"}
        </span>
        <h2 className="mt-2.5 line-clamp-2 text-base font-semibold text-slate-900">
          {post.title}
        </h2>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
          <UserRound size={13} />
          {post.username || "Unknown author"}
        </p>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {excerptOf(post.body)}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
          Read More
          <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [categoryNames, setCategoryNames] = useState<string[]>([]);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }

  function handleCategoryFilterChange(value: string) {
    setCategoryFilter(value);
    setLoading(true);
    setError(null);
  }

  useEffect(() => {
    let cancelled = false;

    categoryService
      .getAll()
      .then((categories) => {
        if (!cancelled) {
          setCategoryNames(categories.map((category) => category.name));
        }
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
      .getAll(
        categoryFilter === "all" ? undefined : { category: categoryFilter },
      )
      .then((data) => {
        if (!cancelled) {
          setPosts(data);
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

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(term) ||
        (post.username ?? "").toLowerCase().includes(term),
    );
  }, [posts, query]);

  const hasFilters = query.trim().length > 0 || categoryFilter !== "all";

  return (
    <div>
      <PageHeader
        title="Explore Posts"
        description="Browse stories and updates from the ContentHub community."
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

      {loading && (
        <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
          Loading posts…
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-line bg-white">
          <EmptyState
            icon={<ImageIcon size={22} />}
            title="Unable to load posts"
            description={error}
            action={
              <button
                type="button"
                onClick={retry}
                className="cursor-pointer rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-page"
              >
                Try again
              </button>
            }
          />
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-lg border border-line bg-white">
          <EmptyState
            icon={<ImageIcon size={22} />}
            title={hasFilters ? "No posts match your filters" : "No posts yet"}
            description={
              hasFilters
                ? "Try a different search term or category."
                : "Published posts will appear here once they are added."
            }
          />
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
