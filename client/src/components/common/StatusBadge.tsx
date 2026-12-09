
import type { ProjectStatus } from "../../types/types";

interface StatusBadgeProps {
  status: ProjectStatus;
}

const statusConfig: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  planning: {
    label: "Planning",
    className: "bg-planning/10 text-planning",
  },
  active: {
    label: "Active",
    className: "bg-active/10 text-active",
  },
  on_hold: {
    label: "On Hold",
    className: "bg-on-hold/10 text-on-hold",
  },
  completed: {
    label: "Completed",
    className: "bg-completed/10 text-completed",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-cancelled/10 text-cancelled",
  },
};

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${config.className}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
};

export default StatusBadge;
