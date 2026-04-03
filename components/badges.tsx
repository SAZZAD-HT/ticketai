import { Category, Priority, Status } from "@/app/generated/prisma/client";

const categoryColors: Record<Category, string> = {
  BUG: "bg-red-100 text-red-700",
  FEATURE_REQUEST: "bg-purple-100 text-purple-700",
  BILLING: "bg-yellow-100 text-yellow-700",
  ACCOUNT: "bg-blue-100 text-blue-700",
  GENERAL_INQUIRY: "bg-gray-100 text-gray-700",
};

const categoryLabels: Record<Category, string> = {
  BUG: "Bug",
  FEATURE_REQUEST: "Feature Request",
  BILLING: "Billing",
  ACCOUNT: "Account",
  GENERAL_INQUIRY: "General Inquiry",
};

const priorityColors: Record<Priority, string> = {
  LOW: "bg-green-100 text-green-700",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  CRITICAL: "bg-red-100 text-red-700",
};

const statusColors: Record<Status, string> = {
  OPEN: "bg-yellow-100 text-yellow-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-700",
};

const statusLabels: Record<Status, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${categoryColors[category]}`}>
      {categoryLabels[category]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${priorityColors[priority]}`}>
      {priority.charAt(0) + priority.slice(1).toLowerCase()}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
