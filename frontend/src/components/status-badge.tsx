import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
    PENDING:
        "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-400",
    IN_PROGRESS:
        "bg-blue-500/15 text-blue-700 border-blue-500/30 dark:text-blue-400",
    RESOLVED:
        "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-400",
    REJECTED:
        "bg-red-500/15 text-red-700 border-red-500/30 dark:text-red-400",
    ESCALATED:
        "bg-purple-500/15 text-purple-700 border-purple-500/30 dark:text-purple-400",
};

export function StatusBadge({
    status,
    className,
}: {
    status: string;
    className?: string;
}) {
    const style =
        STATUS_STYLES[status] ??
        "bg-muted text-muted-foreground border-border";

    return (
        <Badge
            variant="outline"
            className={cn("font-semibold tracking-tight", style, className)}
        >
            {status.replace(/_/g, " ")}
        </Badge>
    );
}
