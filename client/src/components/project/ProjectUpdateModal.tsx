
import { useEffect, useState } from "react";
import { X, FileText, Activity } from "lucide-react";

import {
  PROJECT_STATUSES,
  type ProjectStatus,
  type CreateProjectUpdateRequest,
} from "../../types/types";

interface ProjectUpdateModalProps {
  isOpen: boolean;
  currentStatus: ProjectStatus;
  currentUserRole: "owner" | "member";
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProjectUpdateRequest) => void;
}

const formatLabel = (value: string) =>
  value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const ProjectUpdateModal = ({
  isOpen,
  currentStatus,
  currentUserRole,
  isSubmitting,
  onClose,
  onSubmit,
}: ProjectUpdateModalProps) => {
  const [description, setDescription] = useState("");
  const [newStatus, setNewStatus] = useState<ProjectStatus | "">("");
  const [error, setError] = useState("");

  const isOwner = currentUserRole === "owner";

  useEffect(() => {
    if (isOpen) {
      setDescription("");
      setNewStatus("");
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedDescription = description.trim();

    if (!trimmedDescription && !newStatus) {
      setError("Enter a description or select a new status.");
      return;
    }

    if (newStatus === currentStatus) {
      setError("Select a status different from the current status.");
      return;
    }

    if (
      !isOwner &&
      (newStatus === "completed" || newStatus === "cancelled")
    ) {
      setError("Only the project owner can complete or cancel a project.");
      return;
    }

    const updateData: CreateProjectUpdateRequest = {};

    if (trimmedDescription) {
      updateData.description = trimmedDescription;
    }

    if (newStatus) {
      updateData.newStatus = newStatus;
    }

    onSubmit(updateData);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-update-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border bg-accent-light px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <Activity size={19} />
            </div>

            <div>
              <h2
                id="project-update-title"
                className="text-lg font-bold text-text-primary"
              >
                Add project update
              </h2>

              <p className="text-xs text-text-secondary">
                Record progress or change the project status.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close update modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition hover:bg-white hover:text-text-primary disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {/* Status */}
          <div>
            <label
              htmlFor="update-status"
              className="mb-2 block text-sm font-semibold text-text-primary"
            >
              New project status
            </label>

            <select
              id="update-status"
              value={newStatus}
              onChange={(event) => {
                setNewStatus(event.target.value as ProjectStatus | "");
                setError("");
              }}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              <option value="">No status change</option>

              {PROJECT_STATUSES.map((status) => {
                const restrictedStatus =
                  status === "completed" || status === "cancelled";

                return (
                  <option
                    key={status}
                    value={status}
                    disabled={!isOwner && restrictedStatus}
                  >
                    {formatLabel(status)}
                    {status === currentStatus ? " (Current)" : ""}
                    {!isOwner && restrictedStatus
                      ? " (Owner only)"
                      : ""}
                  </option>
                );
              })}
            </select>

            {!isOwner && (
              <p className="mt-2 text-xs text-text-muted">
                Only the project owner can mark a project as completed or
                cancelled.
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="update-description"
              className="mb-2 block text-sm font-semibold text-text-primary"
            >
              Description
            </label>

            <div className="relative">
              <FileText
                size={17}
                className="absolute left-3 top-3 text-text-muted"
              />

              <textarea
                id="update-description"
                rows={4}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setError("");
                }}
                placeholder="Describe the progress, changes, or work completed..."
                disabled={isSubmitting}
                className="w-full resize-none rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-danger">{error}</p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-text-secondary transition hover:bg-background disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectUpdateModal;
