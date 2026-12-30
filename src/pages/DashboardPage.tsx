import { useCallback, useEffect, useState } from "react";
import {
  FilePlus2,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Tags,
  Users,
} from "lucide-react";
import DataTable from "../components/ui/DataTable";
import type { DataTableColumn } from "../components/ui/DataTable";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import PrimaryButton from "../components/ui/PrimaryButton";
import SecondaryButton from "../components/ui/SecondaryButton";
import StatCard from "../components/ui/StatCard";
import { postService } from "../services/postService";
import { userService } from "../services/userService";
import { categoryService } from "../services/categoryService";
import type { Post } from "../types";
import { formatDate } from "../utils/format";
import { getApiErrorMessage } from "../utils/error";

export default function DashboardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [categoryCount, setCategoryCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([postService.getAll(), userService.getAll(), categoryService.getAll()])
      .then(([postList, users, categories]) => {
        if (cancelled) return;
        setPosts(postList);
        setUserCount(users.length);
        setCategoryCount(categories.length);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(getApiErrorMessage(err, "Unable to load dashboard data."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const recentPosts = posts.slice(0, 5);

  const columns: DataTableColumn<Post>[] = [
    {
      key: "title",
      header: "Title",
      cell: (post) => <span className="font-medium text-slate-900">{post.title}</span>,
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
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A quick overview of your content, people, and categories."
        actions={
          <>
            <SecondaryButton to="/posts" variant="outline">
              <FileText size={16} />
              All Posts
            </SecondaryButton>
            <PrimaryButton to="/posts/create">
              <FilePlus2 size={16} />
              Create Post
            </PrimaryButton>
          </>
        }
      />

      {loading && (
        <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
          Loading dashboard…
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-5 py-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <div className="mt-3">
            <SecondaryButton variant="outline" onClick={retry}>
              Try again
            </SecondaryButton>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="Total Posts"
              value={posts.length}
              icon={<FileText size={20} />}
              hint="Live count from the API"
            />
            <StatCard
              label="Total Users"
              value={userCount ?? 0}
              icon={<Users size={20} />}
              hint="Registered accounts"
            />
            <StatCard
              label="Total Categories"
              value={categoryCount ?? 0}
              icon={<Tags size={20} />}
              hint="Live count from the API"
            />
          </div>

          <div className="rounded-lg border border-line bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <LayoutDashboard size={17} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Recent Posts</h2>
                  <p className="text-xs text-slate-500">
                    The latest content added to ContentHub
                  </p>
                </div>
              </div>
              <SecondaryButton to="/posts" variant="outline" className="py-2">
                View all
              </SecondaryButton>
            </div>

            <DataTable
              columns={columns}
              rows={recentPosts}
              rowKey={(post) => post._id}
              minWidth="min-w-[560px]"
              empty={
                <EmptyState
                  icon={<FileText size={22} />}
                  title="No posts yet"
                  description="Create your first post to see it appear here."
                  action={
                    <PrimaryButton to="/posts/create">
                      <FilePlus2 size={16} />
                      Create Post
                    </PrimaryButton>
                  }
                />
              }
            />
          </div>

          <div className="rounded-lg border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
            <p className="mt-1 text-xs text-slate-500">Jump straight to a common task</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <PrimaryButton to="/posts/create">
                <FilePlus2 size={16} />
                Create Post
              </PrimaryButton>
              <SecondaryButton to="/posts" variant="outline">
                <FileText size={16} />
                Manage Posts
              </SecondaryButton>
              <SecondaryButton to="/categories" variant="outline">
                <FolderOpen size={16} />
                Categories
              </SecondaryButton>
              <SecondaryButton to="/users" variant="outline">
                <Users size={16} />
                Users
              </SecondaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
