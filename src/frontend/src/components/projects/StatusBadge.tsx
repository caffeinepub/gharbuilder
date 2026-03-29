import { ProjectStatus } from "../../backend";

interface StatusBadgeProps {
  status: ProjectStatus;
  size?: "sm" | "md";
}

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = {
    [ProjectStatus.open]: {
      label: "Open",
      className: "bg-purple-700/30 text-purple-300 border-purple-700/40",
    },
    [ProjectStatus.inProgress]: {
      label: "In Progress",
      className: "bg-blue-700/30 text-blue-300 border-blue-700/40",
    },
    [ProjectStatus.completed]: {
      label: "Completed",
      className: "bg-green-700/30 text-green-300 border-green-700/40",
    },
    [ProjectStatus.cancelled]: {
      label: "Cancelled",
      className: "bg-red-700/30 text-red-300 border-red-700/40",
    },
  };

  const c = config[status] || config[ProjectStatus.open];
  const sizeClass =
    size === "sm" ? "text-xs px-2 py-0.5" : "text-xs px-2.5 py-1";

  return (
    <span
      className={`${sizeClass} rounded-full border font-medium ${c.className}`}
    >
      {c.label}
    </span>
  );
}
