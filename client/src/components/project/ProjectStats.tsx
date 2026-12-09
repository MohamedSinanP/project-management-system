
import {
  FolderKanban,
  Activity,
  CircleCheck,
  PauseCircle,
} from "lucide-react";

import type { ProjectStats } from "../../types/types";

interface ProjectStatsProps {
  stats: ProjectStats;
}

const ProjectStatics = ({ stats }: ProjectStatsProps) => {
  const statCards = [
    {
      label: "Total Projects",
      value: stats.totalProjects,
      icon: FolderKanban,
      color: "text-primary",
      background: "bg-primary-light",
    },
    {
      label: "In Progress",
      value: stats.activeProjects,
      icon: Activity,
      color: "text-active",
      background: "bg-active/10",
    },
    {
      label: "Completed",
      value: stats.completedProjects,
      icon: CircleCheck,
      color: "text-completed",
      background: "bg-completed/10",
    },
    {
      label: "Pending",
      value: stats.pendingProjects,
      icon: PauseCircle,
      color: "text-on-hold",
      background: "bg-on-hold/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-secondary">
                {stat.label}
              </p>

              <div className={`rounded-lg p-2.5 ${stat.background}`}>
                <Icon size={20} className={stat.color} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight text-text-primary">
              {stat.value.toString().padStart(2, "0")}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default ProjectStatics;
