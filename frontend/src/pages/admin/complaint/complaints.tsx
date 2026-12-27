import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";

import {
    Search,
    Loader2,
    Eye,
    ChevronDown,
    Trash2,
    Pencil,
    RotateCcw,
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { ComplaintType } from "@/types/complaint-type";
import ComplaintActionForm from "./complaint-action-form";
import { Badge } from "@/components/ui/badge";
import { useDeleteComplaint, useGetComplaints } from "@/api/complaint";
import { useGetAllDepartments } from "@/api/department";
import { useGetComplaintTypes } from "@/api/complaint-type";
import type { Complaint } from "@/types/complaint";
import OptionsButton from "@/components/options-button";
import { StatusBadge } from "@/components/status-badge";
import { ComplaintDetailsDialog } from "@/components/complaint-details-dialog";
import { toast } from "sonner";

const COMPLAINT_STATUSES = [
    "PENDING",
    "IN_PROGRESS",
    "RESOLVED",
    "REJECTED",
    "ESCALATED",
];

function ComplaintsPage() {
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
    const [size, setSize] = useState("20");

    const [department, setDepartment] = useState("ALL");
    const [section, setSection] = useState("ALL");
    const [complaintType, setComplaintType] = useState("ALL");
    const [showComplaintTypeModal, setShowComplaintTypeModal] = useState(false);
    const [selectedComplaintType, setSelectedComplaintType] =
        useState<ComplaintType | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [showActionModal, setShowActionModal] = useState(false);
    const [selectedComplaint, setSelectedComplaint] =
        useState<Complaint | null>(null);

    const sentinelRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
        return () => clearTimeout(id);
    }, [searchTerm]);

    const {
        data: departments,
        isLoading: isDepartmentsLoading,
        isError: isDepartmentsError,
        refetch: refetchDepartments,
    } = useGetAllDepartments();

    const { data: complaintTypes = [] } = useGetComplaintTypes();

    const availableSections = useMemo(() => {
        if (department === "ALL") return [];
        return (
            departments?.find((d) => d.code === department)?.sections ?? []
        );
    }, [departments, department]);

    const handleDepartmentChange = (val: string) => {
        setDepartment(val);
        setSection("ALL");
    };

    const hasActiveFilters =
        searchTerm !== "" ||
        department !== "ALL" ||
        section !== "ALL" ||
        complaintType !== "ALL" ||
        statusFilter !== "ALL";

    const resetFilters = () => {
        setSearchTerm("");
        setDepartment("ALL");
        setSection("ALL");
        setComplaintType("ALL");
        setSelectedComplaintType(null);
        setStatusFilter("ALL");
    };

    const {
        data,
        status,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        refetch,
    } = useGetComplaints({
        studentRollNumber: debouncedSearchTerm,
        studentDepartment: department,
        studentSection: department !== "ALL" ? section : "ALL",
        size: size,
        type: Number.parseInt(complaintType) || undefined,
        status: statusFilter,
    });

    const complaints: Complaint[] = useMemo(
        () => data?.pages.flat() || [],
        [data],
    );

    useEffect(() => {
        if (!sentinelRef.current) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (
                    entries[0].isIntersecting &&
                    hasNextPage &&
                    !isFetchingNextPage
                )
                    fetchNextPage();
            },
            { root: null, rootMargin: "400px", threshold: 0.01 },
        );
        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [deletingComplaint, setDeletingComplaint] =
        useState<Complaint | null>(null);

    const { mutate: deleteComplaintMutate, isPending: isDeleting } =
        useDeleteComplaint();

    const [showViewDialog, setShowViewDialog] = useState(false);

    if (isDepartmentsLoading)
        return (
            <div className="flex items-center justify-center h-64 gap-2 text-muted-foreground">
                <Loader2 className="animate-spin w-5 h-5" /> Loading
                departments...
            </div>
        );

    if (isDepartmentsError)
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
                <span className="text-destructive text-sm">
                    Failed to load departments. Please try again.
                </span>
                <Button onClick={() => refetchDepartments()}>Retry</Button>
            </div>
        );

    if (!departments || departments.length === 0)
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
                <span className="text-muted-foreground text-sm">
                    No departments found. Please add a department first.
                </span>
                <Button onClick={() => navigate("/admin/department")}>
                    Add Department
                </Button>
            </div>
        );

    return (
        <div className="flex flex-col p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-poppins tracking-tight">
                        Complaint Management
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Filter, inspect, and resolve student grievances
                    </p>
                </div>
                {hasActiveFilters && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={resetFilters}
                        className="gap-1.5"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset Filters
                    </Button>
                )}
            </div>

            <Card className="p-4 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by student roll number..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            Department:
                        </span>
                        <Select
                            value={department}
                            onValueChange={handleDepartmentChange}
                        >
                            <SelectTrigger className="w-[180px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">
                                    All departments
                                </SelectItem>
                                {departments?.map((dept) => (
                                    <SelectItem
                                        key={dept.code}
                                        value={dept.code}
                                    >
                                        {dept.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {department !== "ALL" && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                                Section:
                            </span>
                            <Select value={section} onValueChange={setSection}>
                                <SelectTrigger className="w-[130px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">
                                        All sections
                                    </SelectItem>
                                    {availableSections.map((sec) => (
                                        <SelectItem
                                            key={sec.name}
                                            value={sec.name}
                                        >
                                            Section {sec.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            Type:
                        </span>
                        <Button
                            variant="outline"
                            onClick={() => setShowComplaintTypeModal(true)}
                            className="h-9 px-3 text-sm font-normal justify-between gap-2 min-w-[140px]"
                        >
                            <span className="truncate max-w-[180px]">
                                {selectedComplaintType
                                    ? selectedComplaintType.title
                                    : "All types"}
                            </span>
                            <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            Status:
                        </span>
                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger className="w-[150px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">
                                    All statuses
                                </SelectItem>
                                {COMPLAINT_STATUSES.map((s) => (
                                    <SelectItem key={s} value={s}>
                                        {s.replace("_", " ")}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            Size:
                        </span>
                        <Select value={size} onValueChange={setSize}>
                            <SelectTrigger className="w-[80px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="5">5</SelectItem>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="20">20</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </Card>

            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Complaint</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this complaint? This
                            action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="text-sm space-y-2 rounded-lg border p-3 bg-muted/30">
                        <p>
                            <span className="font-semibold">Title:</span>{" "}
                            {deletingComplaint?.title}
                        </p>
                        <p>
                            <span className="font-semibold">Raised By:</span>{" "}
                            {deletingComplaint?.raisedBy || "Anonymous"}
                        </p>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowDeleteDialog(false)}
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={() => {
                                if (!deletingComplaint) return;

                                deleteComplaintMutate(deletingComplaint.id, {
                                    onSuccess: () => {
                                        toast.success(
                                            "Complaint deleted successfully",
                                        );
                                        setShowDeleteDialog(false);
                                        setDeletingComplaint(null);
                                        refetch();
                                    },
                                    onError: () => {
                                        toast.error(
                                            "Failed to delete complaint",
                                        );
                                    },
                                });
                            }}
                        >
                            {isDeleting && (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            )}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {showComplaintTypeModal && (
                <Dialog open onOpenChange={setShowComplaintTypeModal}>
                    <DialogContent className="max-w-lg w-full">
                        <DialogHeader>
                            <DialogTitle>Select Complaint Type</DialogTitle>
                            <DialogDescription>
                                Choose a category to filter complaints.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                            <div
                                className={`border rounded-lg p-3 hover:bg-muted/50 cursor-pointer text-sm font-medium ${
                                    complaintType === "ALL"
                                        ? "border-primary bg-primary/10"
                                        : ""
                                }`}
                                onClick={() => {
                                    setSelectedComplaintType(null);
                                    setComplaintType("ALL");
                                    setShowComplaintTypeModal(false);
                                }}
                            >
                                All Types
                            </div>
                            {complaintTypes?.map((type) => (
                                <div
                                    key={type.id}
                                    className={`border rounded-lg p-3 hover:bg-muted/50 cursor-pointer ${
                                        complaintType === type.id.toString()
                                            ? "border-primary bg-primary/10"
                                            : ""
                                    }`}
                                    onClick={() => {
                                        setSelectedComplaintType(type);
                                        setComplaintType(type.id.toString());
                                        setShowComplaintTypeModal(false);
                                    }}
                                >
                                    <h3 className="font-semibold text-sm">
                                        {type.title}
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {type.description}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setShowComplaintTypeModal(false)}
                            >
                                Close
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}

            {showActionModal && selectedComplaint && (
                <Dialog open onOpenChange={setShowActionModal}>
                    <DialogContent className="max-w-lg w-full p-0">
                        <ComplaintActionForm
                            complaint={selectedComplaint}
                            onClose={() => setShowActionModal(false)}
                            onActionTaken={() => refetch()}
                        />
                    </DialogContent>
                </Dialog>
            )}

            <ComplaintDetailsDialog
                complaint={selectedComplaint}
                open={showViewDialog}
                onOpenChange={(open) => !open && setShowViewDialog(false)}
                complaintTypes={complaintTypes}
            />

            <Card className="w-full py-0 overflow-hidden">
                <Table>
                    <TableHeader className="bg-primary">
                        <TableRow className="hover:bg-primary">
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                ID
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Raised By
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Dept / Section
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Title
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Status
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {status === "pending" ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="text-center py-8"
                                >
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                        <Loader2 className="animate-spin w-4 h-4" />
                                        Loading complaints...
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : status === "error" ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="text-center py-8"
                                >
                                    <div className="flex flex-col items-center gap-2">
                                        <span className="text-destructive text-sm">
                                            Failed to load complaints.
                                        </span>
                                        <Button
                                            size="sm"
                                            onClick={() => refetch()}
                                        >
                                            Retry
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : complaints.length > 0 ? (
                            complaints.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell className="font-medium">
                                        #{c.id}
                                    </TableCell>
                                    <TableCell>
                                        {c.raisedBy ? (
                                            c.raisedBy
                                        ) : (
                                            <Badge variant="outline">
                                                Anonymous
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {c.raisedFromDepartment}-
                                        {c.raisedFromSection}
                                    </TableCell>
                                    <TableCell className="max-w-[280px] truncate font-medium">
                                        {c.title}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={c.status} />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <OptionsButton
                                            options={[
                                                {
                                                    icon: (
                                                        <Eye className="w-4 h-4" />
                                                    ),
                                                    name: "View Details",
                                                    handler: () => {
                                                        setSelectedComplaint(c);
                                                        setShowViewDialog(true);
                                                    },
                                                },
                                                {
                                                    icon: (
                                                        <Pencil className="w-4 h-4" />
                                                    ),
                                                    name: "Take Action",
                                                    handler: () => {
                                                        setSelectedComplaint(c);
                                                        setShowActionModal(
                                                            true,
                                                        );
                                                    },
                                                },
                                                {
                                                    icon: (
                                                        <Trash2 className="w-4 h-4 text-destructive" />
                                                    ),
                                                    name: "Delete",
                                                    handler: () => {
                                                        setDeletingComplaint(c);
                                                        setShowDeleteDialog(
                                                            true,
                                                        );
                                                    },
                                                },
                                            ]}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="text-center py-10 text-muted-foreground"
                                >
                                    No complaints match your filters.
                                </TableCell>
                            </TableRow>
                        )}

                        {complaints.length > 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="py-4">
                                    <div
                                        ref={sentinelRef}
                                        className="flex items-center justify-center"
                                    >
                                        {isFetchingNextPage ? (
                                            <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                                <Loader2 className="animate-spin w-4 h-4" />
                                                Loading more…
                                            </div>
                                        ) : hasNextPage ? (
                                            <div className="h-4" />
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                Showing all {complaints.length}{" "}
                                                complaints
                                            </span>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}

export default ComplaintsPage;
