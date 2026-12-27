import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import type { Complaint, ComplaintAction } from "@/types/complaint";
import type { ComplaintType } from "@/types/complaint-type";
import type { FormElement } from "@/components/form/types";
import { ExternalLink } from "lucide-react";

interface ComplaintDetailsDialogProps {
    complaint: Complaint | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    complaintTypes?: ComplaintType[];
}

function getFieldMeta(
    key: string,
    complaintType?: ComplaintType,
): { label: string; optionLabelMap?: Map<string, string> } {
    if (!complaintType?.fields) {
        return { label: formatFallbackKey(key) };
    }

    let parsedFields: FormElement[] = [];
    if (Array.isArray(complaintType.fields)) {
        parsedFields = complaintType.fields;
    } else if (typeof complaintType.fields === "string") {
        try {
            parsedFields = JSON.parse(complaintType.fields);
        } catch {
            parsedFields = [];
        }
    }

    const field = parsedFields.find(
        (f) => f.elementType === "field" && f.name === key,
    );
    if (!field || field.elementType !== "field") {
        return { label: formatFallbackKey(key) };
    }

    const optionLabelMap = new Map<string, string>();
    if ("options" in field && Array.isArray(field.options)) {
        for (const opt of field.options) {
            optionLabelMap.set(opt.value, opt.label);
        }
    }

    return {
        label: field.label || formatFallbackKey(key),
        optionLabelMap: optionLabelMap.size > 0 ? optionLabelMap : undefined,
    };
}

function formatFallbackKey(key: string): string {
    return key
        .replace(/([A-Z])/g, " $1")
        .replace(/[_-]+/g, " ")
        .replace(/^\w/, (c) => c.toUpperCase())
        .trim();
}

function isFileUrl(val: unknown): val is string {
    return (
        typeof val === "string" &&
        (val.includes("/file/view/") ||
            /^https?:\/\/.*\.(png|jpe?g|gif|webp|pdf|docx?|txt)$/i.test(val))
    );
}

function isImageUrl(url: string): boolean {
    return /\.(png|jpe?g|gif|webp)$/i.test(url);
}

function renderMetaValue(
    value: unknown,
    optionLabelMap?: Map<string, string>,
): React.ReactNode {
    if (value === null || value === undefined || value === "") {
        return <span className="text-muted-foreground">-</span>;
    }

    if (Array.isArray(value)) {
        if (value.length === 0) {
            return <span className="text-muted-foreground">-</span>;
        }
        return (
            <div className="flex flex-wrap gap-2">
                {value.map((item, idx) => (
                    <span key={idx}>{renderMetaValue(item, optionLabelMap)}</span>
                ))}
            </div>
        );
    }

    if (isFileUrl(value)) {
        return (
            <div className="space-y-2">
                {isImageUrl(value) && (
                    <img
                        src={value}
                        alt="Attachment"
                        className="max-h-40 rounded-md border object-cover"
                    />
                )}
                <a
                    href={value}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                    View Attachment <ExternalLink className="h-3.5 w-3.5" />
                </a>
            </div>
        );
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (typeof value === "object") {
        return (
            <code className="text-xs bg-muted px-2 py-1 rounded">
                {JSON.stringify(value)}
            </code>
        );
    }

    const strVal = String(value);
    return optionLabelMap?.get(strVal) ?? strVal;
}

export function ComplaintDetailsDialog({
    complaint,
    open,
    onOpenChange,
    complaintTypes,
}: ComplaintDetailsDialogProps) {
    const matchedType = complaintTypes?.find(
        (t) => t.id === complaint?.complaintTypeId,
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-full max-w-none sm:max-w-3xl max-h-[90vh] overflow-y-auto scrollbar">
                <DialogHeader>
                    <div className="flex items-center justify-between gap-3 pr-6">
                        <DialogTitle className="text-xl">
                            Complaint #{complaint?.id}
                        </DialogTitle>
                        {complaint && <StatusBadge status={complaint.status} />}
                    </div>
                </DialogHeader>

                {complaint && (
                    <div className="space-y-5">
                        <Card className="py-4 gap-3">
                            <CardHeader className="pb-0">
                                <CardTitle className="text-base">
                                    Basic Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                        Title
                                    </span>
                                    <p className="font-semibold text-base mt-0.5">
                                        {complaint.title}
                                    </p>
                                </div>

                                <div>
                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                        Description
                                    </span>
                                    <p className="text-muted-foreground mt-0.5 whitespace-pre-wrap">
                                        {complaint.description}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t">
                                    <div>
                                        <span className="text-xs text-muted-foreground block">
                                            Raised By
                                        </span>
                                        {complaint.raisedBy ? (
                                            <span className="font-medium">
                                                {complaint.raisedBy}
                                            </span>
                                        ) : (
                                            <Badge variant="outline">
                                                Anonymous
                                            </Badge>
                                        )}
                                    </div>
                                    <div>
                                        <span className="text-xs text-muted-foreground block">
                                            Department / Section
                                        </span>
                                        <span className="font-medium">
                                            {complaint.raisedFromDepartment}-
                                            {complaint.raisedFromSection}
                                        </span>
                                    </div>
                                    {matchedType && (
                                        <div>
                                            <span className="text-xs text-muted-foreground block">
                                                Category
                                            </span>
                                            <span className="font-medium">
                                                {matchedType.title}
                                            </span>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-xs text-muted-foreground block">
                                            Created At
                                        </span>
                                        <span className="font-medium">
                                            {complaint.createdAt
                                                ? new Date(
                                                      complaint.createdAt,
                                                  ).toLocaleString()
                                                : "-"}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-xs text-muted-foreground block">
                                            Last Updated
                                        </span>
                                        <span className="font-medium">
                                            {complaint.updatedAt
                                                ? new Date(
                                                      complaint.updatedAt,
                                                  ).toLocaleString()
                                                : "-"}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {complaint.meta &&
                            Object.keys(complaint.meta).length > 0 && (
                                <Card className="py-4 gap-3">
                                    <CardHeader className="pb-0">
                                        <CardTitle className="text-base">
                                            Form Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="px-6">
                                        <div className="rounded-lg border overflow-hidden">
                                            <Table>
                                                <TableBody>
                                                    {Object.entries(
                                                        complaint.meta,
                                                    ).map(([key, value]) => {
                                                        const {
                                                            label,
                                                            optionLabelMap,
                                                        } = getFieldMeta(
                                                            key,
                                                            matchedType,
                                                        );
                                                        return (
                                                            <TableRow key={key}>
                                                                <TableCell className="font-medium w-1/3 bg-muted/40 whitespace-normal">
                                                                    {label}
                                                                </TableCell>
                                                                <TableCell className="whitespace-normal">
                                                                    {renderMetaValue(
                                                                        value,
                                                                        optionLabelMap,
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        );
                                                    })}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                        {complaint.actions && complaint.actions.length > 0 && (
                            <Card className="py-4 gap-3">
                                <CardHeader className="pb-0">
                                    <CardTitle className="text-base">
                                        Action Timeline
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {complaint.actions.map(
                                        (
                                            action: ComplaintAction,
                                            idx: number,
                                        ) => (
                                            <div
                                                key={idx}
                                                className="rounded-lg border p-3.5 bg-muted/20 space-y-1.5 text-sm"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <StatusBadge
                                                            status={
                                                                action.actionType
                                                            }
                                                        />
                                                        <span className="text-xs font-medium text-muted-foreground">
                                                            by{" "}
                                                            {action.performedBy}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">
                                                        {action.performedAt
                                                            ? new Date(
                                                                  action.performedAt,
                                                              ).toLocaleString()
                                                            : "-"}
                                                    </span>
                                                </div>
                                                <p className="text-foreground">
                                                    {action.remarks || (
                                                        <span className="text-muted-foreground italic">
                                                            No remarks provided.
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
