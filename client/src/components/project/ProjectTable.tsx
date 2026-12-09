
import {
  Eye, Pencil, Trash2, FolderKanban
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";
import type { Project } from "../../types/types";

interface ProjectTableProps {
  projects: Project[];
  currentUserId: string;
  onView: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

const formatDate = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const priorityStyles: Record<Project["priority"], string> = {
  low: "bg-low/10 text-low",
  medium: "bg-medium/10 text-medium",
  high: "bg-high/10 text-high",
  urgent: "bg-urgent/10 text-urgent",
};

const ProjectTable = ({
  projects,
  currentUserId,
  onView,
  onEdit,
  onDelete,
}: ProjectTableProps) => {
  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-16 text-center">
        <div className="rounded-2xl bg-primary-light p-4">
          <FolderKanban size={30} className="text-primary" />
        </div>

        <h3 className="mt-4 font-semibold text-text-primary">
          No projects found
        </h3>

        <p className="mt-1 max-w-sm text-sm text-text-secondary">
          Try changing your search or filters, or create a new project to get
          started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-accent-light/60">
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Project
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Status
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Priority
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Start Date
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Due Date
              </th>
              <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {projects.map((project) => {
              const isOwner = project.ownerId === currentUserId;

              return (
                <tr
                  key={project.publicId}
                  className="transition hover:bg-accent-light/40"
                >
                  <td className="max-w-[280px] px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onView(project)}
                      className="text-left"
                    >
                      <p className="truncate text-sm font-semibold text-text-primary transition hover:text-primary">
                        {project.name}
                      </p>

                      <p className="mt-1 truncate text-xs text-text-secondary">
                        {project.description}
                      </p>
                    </button>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <StatusBadge status={project.status} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${priorityStyles[project.priority]}`}
                    >
                      {project.priority}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-text-secondary">
                    {formatDate(project.startDate)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-text-secondary">
                    {formatDate(project.dueDate)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView(project)}
                        title="View project"
                        aria-label={`View ${project.name}`}
                        className="rounded-lg p-2 text-text-secondary transition hover:bg-primary-light hover:text-primary"
                      >
                        <Eye size={17} />
                      </button>

                      {isOwner && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEdit(project)}
                            title="Edit project"
                            aria-label={`Edit ${project.name}`}
                            className="rounded-lg p-2 text-text-secondary transition hover:bg-primary-light hover:text-primary"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(project)}
                            title="Delete project"
                            aria-label={`Delete ${project.name}`}
                            className="rounded-lg p-2 text-text-secondary transition hover:bg-cancelled/10 hover:text-cancelled"
                          >
                            <Trash2 size={17} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-border px-5 py-3">
        <p className="text-xs text-text-secondary">
          Showing {projects.length}{" "}
          {projects.length === 1 ? "project" : "projects"} on this page
        </p>
      </div>
    </div>
  );
};

export default ProjectTable;
