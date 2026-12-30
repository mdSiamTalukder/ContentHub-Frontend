import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Calendar, Pencil, Search as SearchIcon, Trash2, UserPlus, Users as UsersIcon } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import DataTable from "../../components/ui/DataTable";
import type { DataTableColumn } from "../../components/ui/DataTable";
import EmptyState from "../../components/ui/EmptyState";
import FormInput from "../../components/ui/FormInput";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SearchInput from "../../components/ui/SearchInput";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { useAuth } from "../../context/useAuth";
import { userService } from "../../services/userService";
import type { User } from "../../types";
import { formatDate, resolveImageUrl } from "../../utils/format";
import { getApiErrorMessage } from "../../utils/error";

export default function UsersPage() {
  const { user: currentUser, updateUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");

  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editErrors, setEditErrors] = useState<{ username?: string; email?: string }>({});
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }

  useEffect(() => {
    let cancelled = false;

    userService
      .getAll()
      .then((list) => {
        if (!cancelled) {
          setUsers(list);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Unable to load users."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter(
      (item) =>
        item.username.toLowerCase().includes(term) || item.email.toLowerCase().includes(term),
    );
  }, [users, query]);

  function openEdit(user: User) {
    setEditTarget(user);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditErrors({});
    setEditError(null);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (!editTarget) return;
    setEditError(null);

    const errors: { username?: string; email?: string } = {};
    if (!editUsername.trim()) errors.username = "Username is required.";
    if (!editEmail.trim()) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      errors.email = "Enter a valid email address.";
    }
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const updated = await userService.update(editTarget._id, {
        username: editUsername.trim(),
        email: editEmail.trim(),
      });
      setUsers((list) => list.map((item) => (item._id === updated._id ? updated : item)));
      if (currentUser && currentUser._id === updated._id) {
        updateUser(updated);
      }
      setEditTarget(null);
    } catch (err: unknown) {
      setEditError(getApiErrorMessage(err, "Unable to update the user."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await userService.remove(deleteTarget._id);
      setUsers((list) => list.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Unable to delete the user."));
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<User>[] = [
    {
      key: "user",
      header: "User",
      cell: (user) => (
        <span className="flex items-center gap-3">
          <Avatar
            name={user.username}
            src={user.profile ? resolveImageUrl(user.profile) : null}
            size="md"
          />
          <span className="min-w-0">
            <span className="block truncate font-medium text-slate-900">{user.username}</span>
            {currentUser?._id === user._id && (
              <span className="text-xs text-slate-400">You</span>
            )}
          </span>
        </span>
      ),
    },
    {
      key: "email",
      header: "Email",
      cell: (user) => <span className="break-all">{user.email}</span>,
    },
    {
      key: "joined",
      header: "Joined",
      cell: (user) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-500">
          <Calendar size={14} />
          {formatDate(user.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      cell: (user) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="Edit user"
            onClick={() => openEdit(user)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-slate-600 hover:bg-page hover:text-slate-900"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            title={
              currentUser?._id === user._id
                ? "You cannot delete your own account"
                : "Delete user"
            }
            disabled={currentUser?._id === user._id}
            onClick={() => setDeleteTarget(user)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Users"
        description="View and manage the accounts registered in ContentHub."
        actions={
          <SecondaryButton to="/signup" variant="outline">
            <UserPlus size={16} />
            New account
          </SecondaryButton>
        }
      />

      <div className="mb-5">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by username or email…"
          label="Search users"
        />
      </div>

      {actionError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      {loading && (
        <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
          Loading users…
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-line bg-white">
          <EmptyState
            icon={<UsersIcon size={22} />}
            title="Users could not be loaded"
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
          rowKey={(user) => user._id}
          minWidth="min-w-[640px]"
          empty={
            query.trim() ? (
              <div className="rounded-lg border border-line bg-white">
                <EmptyState
                  icon={<SearchIcon size={22} />}
                  title="No users match your search"
                  description="Try a different username or email."
                  action={
                    <SecondaryButton variant="outline" onClick={() => setQuery("")}>
                      Clear search
                    </SecondaryButton>
                  }
                />
              </div>
            ) : (
              <div className="rounded-lg border border-line bg-white">
                <EmptyState
                  icon={<UsersIcon size={22} />}
                  title="No users found"
                  description="Accounts will appear here after they register."
                />
              </div>
            )
          }
        />
      )}

      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title="Edit user"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          {editError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {editError}
            </div>
          )}
          <FormInput
            id="edit-username"
            label="Username"
            required
            value={editUsername}
            error={editErrors.username}
            onChange={(event) => setEditUsername(event.target.value)}
          />
          <FormInput
            id="edit-email"
            label="Email"
            type="email"
            required
            value={editEmail}
            error={editErrors.email}
            onChange={(event) => setEditEmail(event.target.value)}
          />
          <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
            <SecondaryButton
              type="button"
              variant="outline"
              onClick={() => setEditTarget(null)}
              disabled={saving}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={saving}>
              Save changes
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete user"
        message={`Are you sure you want to delete “${deleteTarget?.username ?? ""}”?`}
        confirmLabel="Delete user"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
