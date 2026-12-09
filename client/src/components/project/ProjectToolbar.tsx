import { Search, ChevronDown, X } from "lucide-react";

import type {
  ProjectStatus,
  ProjectPriority,
} from "../../types/types";

interface ProjectToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;

  statusFilter: ProjectStatus | "all";
  onStatusChange: (value: ProjectStatus | "all") => void;

  priorityFilter: ProjectPriority | "all";
  onPriorityChange: (value: ProjectPriority | "all") => void;

  onClearFilters: () => void;
}

const ProjectToolbar = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  onClearFilters,
}: ProjectToolbarProps) => {
  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all";

  const fieldClassName =
    "h-11 w-full rounded-xl border border-border bg-background text-sm text-text-primary outline-none transition placeholder:text-text-muted hover:border-accent focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10";

  const selectClassName = `${fieldClassName} appearance-none pl-3.5 pr-10`;

  const chipClassName =
    "inline-flex items-center gap-1.5 rounded-full bg-primary-light py-1 pl-3 pr-1.5 text-xs font-medium text-primary";

  const chipButtonClassName =
    "flex h-5 w-5 items-center justify-center rounded-full text-primary transition hover:bg-primary hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

  return (
    <div className="border-b border-border px-5 py-4 sm:px-6">
      {/* Search and filters */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1fr)_200px_200px_auto]">
        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by project name or description..."
            aria-label="Search projects"
            className={`${fieldClassName} pl-10 pr-4`}
          />
        </div>

        {/* Status filter */}
        <div className="relative">
          <label htmlFor="project-status-filter" className="sr-only">
            Filter by status
          </label>

          <select
            id="project-status-filter"
            value={statusFilter}
            onChange={(event) =>
              onStatusChange(event.target.value as ProjectStatus | "all")
            }
            className={selectClassName}
          >
            <option value="all">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted"
          />
        </div>

        {/* Priority filter */}
        <div className="relative">
          <label htmlFor="project-priority-filter" className="sr-only">
            Filter by priority
          </label>

          <select
            id="project-priority-filter"
            value={priorityFilter}
            onChange={(event) =>
              onPriorityChange(
                event.target.value as ProjectPriority | "all"
              )
            }
            className={selectClassName}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
            <option value="urgent">Urgent Priority</option>
          </select>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted"
          />
        </div>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-medium text-text-secondary transition hover:bg-accent-light hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <X size={15} />
            Clear filters
          </button>
        )}
      </div>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-muted">
            Active filters:
          </span>

          {search.trim() !== "" && (
            <span className={chipClassName}>
              Search: {search.trim()}
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Remove search filter"
                className={chipButtonClassName}
              >
                <X size={12} />
              </button>
            </span>
          )}

          {statusFilter !== "all" && (
            <span className={chipClassName}>
              Status: {statusFilter.replace("_", " ")}
              <button
                type="button"
                onClick={() => onStatusChange("all")}
                aria-label="Remove status filter"
                className={chipButtonClassName}
              >
                <X size={12} />
              </button>
            </span>
          )}

          {priorityFilter !== "all" && (
            <span className={chipClassName}>
              Priority: {priorityFilter}
              <button
                type="button"
                onClick={() => onPriorityChange("all")}
                aria-label="Remove priority filter"
                className={chipButtonClassName}
              >
                <X size={12} />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectToolbar;