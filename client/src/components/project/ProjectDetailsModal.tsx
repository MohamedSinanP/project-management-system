import { useCallback, useEffect, useState } from "react";
import {
  X,
  CalendarDays,
  Clock3,
  UserRound,
  Users,
  Hash,
  CircleDot,
  CalendarCheck,
  Activity,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import {
  getProjectByIdApi,
  getProjectUpdatesApi,
  createProjectUpdateApi,
} from "../../apis/project.api";

import type {
  ProjectDetails,
  ProjectStatus,
  ProjectPriority,
  ProjectUpdate,
  ProjectUpdatesResponse,
  CreateProjectUpdateRequest,
} from "../../types/types";

import ProjectUpdateModal from "./ProjectUpdateModal";

interface ProjectDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectDetails | null;
}

const statusStyles: Record<ProjectStatus, string> = {
  planning: "bg-planning/10 text-planning",
  active: "bg-active/10 text-active",
  on_hold: "bg-on-hold/10 text-on-hold",
  completed: "bg-completed/10 text-completed",
  cancelled: "bg-cancelled/10 text-cancelled",
};

const priorityStyles: Record<ProjectPriority, string> = {
  low: "bg-low/10 text-low",
  medium: "bg-medium/10 text-medium",
  high: "bg-high/10 text-high",
  urgent: "bg-urgent/10 text-urgent",
};

// UI-only: small colored dot that matches each status pill
const statusDotStyles: Record<ProjectStatus, string> = {
  planning: "bg-planning",
  active: "bg-active",
  on_hold: "bg-on-hold",
  completed: "bg-completed",
  cancelled: "bg-cancelled",
};

const formatLabel = (value: string) =>
  value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatDate = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const formatDateTime = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const DetailItem = ({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) => (
  <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 transition hover:border-accent hover:shadow-sm hover:shadow-primary/5">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
      <Icon size={17} />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-text-muted">{label}</p>
      <p className="mt-0.5 break-words text-sm font-semibold text-text-primary">
        {value}
      </p>
    </div>
  </div>
);

const SectionTitle = ({
  icon: Icon,
  children,
}: {
  icon?: LucideIcon;
  children: React.ReactNode;
}) => (
  <div className="flex items-center gap-2">
    {Icon && <Icon size={17} className="text-primary" />}
    <h3 className="text-sm font-bold text-text-primary">{children}</h3>
  </div>
);

const ProjectDetailsModal = ({
  isOpen,
  onClose,
  project,
}: ProjectDetailsModalProps) => {
  const [displayProject, setDisplayProject] =
    useState<ProjectDetails | null>(project);

  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [pagination, setPagination] =
    useState<ProjectUpdatesResponse["pagination"] | null>(null);

  const [page, setPage] = useState(1);
  const limit = 10;

  const [isUpdatesLoading, setIsUpdatesLoading] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isSubmittingUpdate, setIsSubmittingUpdate] = useState(false);

  // Keep local project details synchronized with the dashboard prop.
  useEffect(() => {
    setDisplayProject(project);
  }, [project]);

  // Reset activity when another project is opened.
  useEffect(() => {
    setPage(1);
    setUpdates([]);
    setPagination(null);
  }, [project?.publicId]);

  // Fetch activity history.
  const fetchUpdates = useCallback(async () => {
    if (!project) return;

    try {
      setIsUpdatesLoading(true);

      const result = await getProjectUpdatesApi(
        project.publicId,
        page,
        limit
      );

      setUpdates(result.updates);
      setPagination(result.pagination);
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ??
        "Failed to load project activity."
        : "Failed to load project activity.";

      toast.error(message);
    } finally {
      setIsUpdatesLoading(false);
    }
  }, [project?.publicId, page]);

  useEffect(() => {
    if (isOpen && project) {
      void fetchUpdates();
    }
  }, [isOpen, project?.publicId, fetchUpdates]);

  // Create a project update.
  const handleCreateUpdate = async (
    updateData: CreateProjectUpdateRequest
  ) => {
    if (!displayProject) return;

    try {
      setIsSubmittingUpdate(true);

      await createProjectUpdateApi(
        displayProject.publicId,
        updateData
      );

      toast.success("Project update added successfully.");

      setIsUpdateModalOpen(false);

      // Refresh project details to display the latest status.
      const updatedProject = await getProjectByIdApi(
        displayProject.publicId
      );

      setDisplayProject(updatedProject);

      // Always return to the newest activity page.
      if (page !== 1) {
        setPage(1);
      } else {
        await fetchUpdates();
      }
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ??
        "Failed to create project update."
        : "Failed to create project update.";

      toast.error(message);
    } finally {
      setIsSubmittingUpdate(false);
    }
  };

  if (!isOpen || !displayProject) return null;

  const pageButtonClassName =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary transition hover:border-primary/40 hover:bg-primary-light hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-surface disabled:hover:text-text-secondary";

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-sidebar/50 p-3 backdrop-blur-sm sm:p-6"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-details-title"
          className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-sidebar/30"
        >
          {/* Header */}
          <div className="relative overflow-hidden bg-sidebar px-5 py-6 sm:px-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-primary/50 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-48 rounded-full bg-accent/20 blur-3xl"
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-black/20">
                  <CircleDot size={22} />
                </div>

                <div className="min-w-0">
                  <h2
                    id="project-details-title"
                    className="break-words text-xl font-extrabold tracking-tight text-white sm:text-2xl"
                  >
                    {displayProject.name}
                  </h2>

                  <p className="mt-1 text-sm text-white/65">
                    Project details, team, and activity
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto px-5 py-6 sm:px-7">
            <div className="space-y-8">
              {/* Status and Priority */}
              <section className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[displayProject.status]}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${statusDotStyles[displayProject.status]}`}
                  />
                  {formatLabel(displayProject.status)}
                </span>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[displayProject.priority]}`}
                >
                  {formatLabel(displayProject.priority)} Priority
                </span>
              </section>

              {/* Description */}
              <section>
                <SectionTitle>About this project</SectionTitle>

                <p className="mt-2 max-w-prose whitespace-pre-wrap text-sm leading-6 text-text-secondary">
                  {displayProject.description || "No description provided."}
                </p>
              </section>

              {/* Project Information */}
              <section>
                <div className="mb-3">
                  <SectionTitle>Project information</SectionTitle>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailItem
                    icon={CalendarDays}
                    label="Start date"
                    value={formatDate(displayProject.startDate)}
                  />

                  <DetailItem
                    icon={CalendarCheck}
                    label="Due date"
                    value={formatDate(displayProject.dueDate)}
                  />

                  <DetailItem
                    icon={Hash}
                    label="Project ID"
                    value={displayProject.publicId}
                  />

                  <DetailItem
                    icon={Clock3}
                    label="Created on"
                    value={formatDate(displayProject.createdAt)}
                  />

                  <DetailItem
                    icon={Clock3}
                    label="Last updated"
                    value={formatDate(displayProject.updatedAt)}
                  />
                </div>
              </section>

              {/* Owner */}
              <section>
                <div className="mb-3">
                  <SectionTitle icon={UserRound}>Project owner</SectionTitle>
                </div>

                {displayProject.owner ? (
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-gradient-to-r from-accent-light to-surface p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-white">
                      {displayProject.owner.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text-primary">
                        {displayProject.owner.name}
                      </p>

                      <p className="truncate text-xs text-text-secondary">
                        {displayProject.owner.email}
                      </p>
                    </div>

                    <span className="ml-auto shrink-0 rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                      Owner
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-text-muted">
                    Owner information unavailable.
                  </p>
                )}
              </section>

              {/* Contributors */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <SectionTitle icon={Users}>Contributors</SectionTitle>

                  <span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
                    {displayProject.members.length}
                  </span>
                </div>

                {displayProject.members.length > 0 ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {displayProject.members.map((member) => (
                      <div
                        key={member._id}
                        className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition hover:border-accent"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
                          {member.name.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-text-primary">
                            {member.name}
                          </p>

                          <p className="truncate text-xs text-text-secondary">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-accent/60 bg-accent-light/50 px-4 py-8 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary-light text-primary">
                      <Users size={20} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-text-primary">
                      No contributors assigned
                    </p>

                    <p className="mt-1 text-xs text-text-secondary">
                      This project currently has no contributors.
                    </p>
                  </div>
                )}
              </section>

              {/* Activity History */}
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <SectionTitle icon={Activity}>Activity history</SectionTitle>

                  <button
                    type="button"
                    onClick={() => setIsUpdateModalOpen(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-primary/25 transition hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
                  >
                    <Plus size={15} />
                    Add update
                  </button>
                </div>

                {isUpdatesLoading ? (
                  <div className="space-y-3" aria-busy="true">
                    {[0, 1].map((row) => (
                      <div
                        key={row}
                        className="h-20 animate-pulse rounded-xl bg-accent-light motion-reduce:animate-none"
                      />
                    ))}
                  </div>
                ) : updates.length > 0 ? (
                  <div className="space-y-4">
                    {/* Timeline */}
                    <div className="relative space-y-4">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-4 left-4 top-4 w-px bg-border"
                      />

                      {updates.map((update) => (
                        <div key={update._id} className="relative flex gap-3">
                          <div className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary ring-4 ring-surface">
                            {update.userId.name.charAt(0).toUpperCase()}
                          </div>

                          <div className="min-w-0 flex-1 rounded-xl border border-border bg-background p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-text-primary">
                                {update.userId.name}
                              </p>

                              <p className="text-xs text-text-muted">
                                {formatDateTime(update.createdAt)}
                              </p>
                            </div>

                            {update.previousStatus && update.newStatus && (
                              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                <span
                                  className={`rounded-full px-2.5 py-1 ${statusStyles[update.previousStatus]}`}
                                >
                                  {formatLabel(update.previousStatus)}
                                </span>

                                <span className="text-text-muted">→</span>

                                <span
                                  className={`rounded-full px-2.5 py-1 font-semibold ${statusStyles[update.newStatus]}`}
                                >
                                  {formatLabel(update.newStatus)}
                                </span>
                              </div>
                            )}

                            {update.description && (
                              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-text-secondary">
                                {update.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {pagination && pagination.totalPages > 1 && (
                      <div className="flex items-center justify-between border-t border-border pt-4">
                        <span className="text-xs text-text-secondary">
                          Page {pagination.page} of {pagination.totalPages}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={pagination.page <= 1 || isUpdatesLoading}
                            onClick={() =>
                              setPage((previous) => previous - 1)
                            }
                            aria-label="Previous activity page"
                            className={pageButtonClassName}
                          >
                            <ChevronLeft size={17} />
                          </button>

                          <button
                            type="button"
                            disabled={
                              pagination.page >= pagination.totalPages ||
                              isUpdatesLoading
                            }
                            onClick={() =>
                              setPage((previous) => previous + 1)
                            }
                            aria-label="Next activity page"
                            className={pageButtonClassName}
                          >
                            <ChevronRight size={17} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-accent/60 bg-accent-light/50 px-4 py-8 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary-light text-primary">
                      <Activity size={20} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-text-primary">
                      No activity yet
                    </p>

                    <p className="mt-1 text-xs text-text-secondary">
                      Project updates will appear here.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end border-t border-border bg-accent-light/40 px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-primary transition hover:border-primary/40 hover:bg-primary-light hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Add Update Modal */}
      <ProjectUpdateModal
        isOpen={isUpdateModalOpen}
        currentStatus={displayProject.status}
        currentUserRole={displayProject.currentUserRole}
        isSubmitting={isSubmittingUpdate}
        onClose={() => setIsUpdateModalOpen(false)}
        onSubmit={handleCreateUpdate}
      />
    </>
  );
};

export default ProjectDetailsModal;