import { useEffect, useState } from "react";
import { FolderOpen, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import DataTable from "../../components/ui/DataTable";
import type { DataTableColumn } from "../../components/ui/DataTable";
import EmptyState from "../../components/ui/EmptyState";
import FormInput from "../../components/ui/FormInput";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { categoryService } from "../../services/categoryService";
import type { Category } from "../../types";
import { formatDate } from "../../utils/format";
import { getApiErrorMessage } from "../../utils/error";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    categoryService
      .getAll()
      .then((list) => {
        if (!cancelled) {
          setCategories(list);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getApiErrorMessage(err, "Unable to load categories."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((value) => value + 1);
  }

  function openCreate() {
    setEditing(null);
    setName("");
    setNameError(null);
    setSaveError(null);
    setModalOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setName(category.name);
    setNameError(null);
    setSaveError(null);
    setModalOpen(true);
  }

  async function handleSave() {
    setSaveError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Enter a category name.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await categoryService.update(editing._id, trimmed);
      } else {
        await categoryService.create(trimmed);
      }
      setModalOpen(false);
      setReloadKey((value) => value + 1);
    } catch (err: unknown) {
      setSaveError(getApiErrorMessage(err, "Unable to save the category."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await categoryService.remove(deleteTarget._id);
      setDeleteTarget(null);
      setReloadKey((value) => value + 1);
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err, "Unable to delete the category."));
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<Category>[] = [
    {
      key: "name",
      header: "Name",
      cell: (category) => (
        <span className="flex items-center gap-2.5 font-medium text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
            <Tags size={15} />
          </span>
          {category.name}
        </span>
      ),
    },
    {
      key: "created",
      header: "Created",
      cell: (category) => formatDate(category.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      cell: (category) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="Edit category"
            onClick={() => openEdit(category)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-slate-600 hover:bg-page hover:text-slate-900"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            title="Delete category"
            onClick={() => setDeleteTarget(category)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-red-600 hover:bg-red-50"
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
        title="Categories"
        description="Organize your posts with categories."
        actions={
          <PrimaryButton onClick={openCreate}>
            <Plus size={16} />
            Add Category
          </PrimaryButton>
        }
      />

      {actionError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      {loading && (
        <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
          Loading categories…
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-line bg-white">
          <EmptyState
            icon={<FolderOpen size={22} />}
            title="Categories could not be loaded"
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
          rows={categories}
          rowKey={(category) => category._id}
          minWidth="min-w-[480px]"
          empty={
            <div className="rounded-lg border border-line bg-white">
              <EmptyState
                icon={<FolderOpen size={22} />}
                title="No categories yet"
                description="Add your first category to start organizing posts."
                action={
                  <PrimaryButton onClick={openCreate}>
                    <Plus size={16} />
                    Add Category
                  </PrimaryButton>
                }
              />
            </div>
          }
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit category" : "Add category"}
        footer={
          <>
            <SecondaryButton
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton onClick={handleSave} loading={saving}>
              {editing ? "Save changes" : "Add category"}
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-4">
          {saveError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {saveError}
            </div>
          )}
          <FormInput
            id="category-name"
            label="Category name"
            placeholder="e.g. Technology"
            required
            value={name}
            error={nameError}
            onChange={(event) => {
              setName(event.target.value);
              setNameError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSave();
            }}
          />
          <p className="text-xs text-slate-500">Categories are saved in the database.</p>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete category"
        message={`Are you sure you want to delete “${deleteTarget?.name ?? ""}”?`}
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
