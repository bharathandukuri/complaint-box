import { useState } from "react";
import NewComplaintForm from "./new-complaint-form";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Eye, Loader2, Plus, Trash2 } from "lucide-react";
import OptionsButton from "@/components/options-button";
import type { Complaint } from "@/types/complaint";
import { useDeleteComplaint, useGetStudentComplaints } from "@/api/complaint";
import { useGetComplaintTypes } from "@/api/complaint-type";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/status-badge";
import { ComplaintDetailsDialog } from "@/components/complaint-details-dialog";
import { queryClient } from "@/main";
import { toast } from "sonner";

function Complaints() {
    const [open, setOpen] = useState(false);

    const [selectedComplaint, setSelectedComplaint] =
        useState<Complaint | null>(null);
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const { data, isLoading, isError, refetch } = useGetStudentComplaints();
    const { data: complaintTypes = [] } = useGetComplaintTypes();
    const deleteMutation = useDeleteComplaint();

    return (
        <div className="flex flex-col p-5 sm:p-6 space-y-5">
            {open && <NewComplaintForm open={open} setOpen={setOpen} />}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-poppins tracking-tight">
                        My Complaints
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Submit new grievances and track resolution updates
                    </p>
                </div>
                <Button onClick={() => setOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Complaint
                </Button>
            </div>

            <ComplaintDetailsDialog
                complaint={selectedComplaint}
                open={openViewDialog}
                onOpenChange={(isOpen) => !isOpen && setOpenViewDialog(false)}
                complaintTypes={complaintTypes}
            />

            <Dialog
                open={openDeleteDialog}
                onOpenChange={(isOpen) => !isOpen && setOpenDeleteDialog(false)}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Complaint</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-foreground">
                            {selectedComplaint?.title}
                        </span>
                        ? This action cannot be undone.
                    </p>
                    <DialogFooter className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setOpenDeleteDialog(false)}
                            disabled={deleteMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() =>
                                selectedComplaint &&
                                deleteMutation.mutate(selectedComplaint.id, {
                                    onSuccess: () => {
                                        toast.success(
                                            "Complaint deleted successfully",
                                        );
                                        setOpenDeleteDialog(false);
                                        queryClient.invalidateQueries({
                                            queryKey: ["users", "me"],
                                        });
                                        refetch();
                                    },
                                    onError: () => {
                                        setOpenDeleteDialog(false);
                                        toast.error(
                                            "Failed to delete complaint.",
                                        );
                                    },
                                })
                            }
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending && (
                                <Loader2 className="animate-spin w-4 h-4 mr-2" />
                            )}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Card className="w-full py-0 overflow-hidden">
                <Table>
                    <TableHeader className="bg-primary">
                        <TableRow className="hover:bg-primary">
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                ID
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Title
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Description
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Status
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Created At
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="py-8 text-center"
                                >
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                        <Loader2 className="animate-spin w-4 h-4" />
                                        Loading complaints...
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : isError ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="py-8 text-center"
                                >
                                    <div className="flex flex-col items-center gap-2">
                                        <span className="text-destructive text-sm">
                                            Failed to load complaints.
                                        </span>
                                        <Button
                                            onClick={() => refetch()}
                                            size="sm"
                                        >
                                            Retry
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : !data || data.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="py-10 text-muted-foreground text-center"
                                >
                                    No complaints found. Click &ldquo;New
                                    Complaint&rdquo; to lodge your first one.
                                </TableCell>
                            </TableRow>
                        ) : (
                            data.map((complaint: Complaint) => (
                                <TableRow key={complaint.id}>
                                    <TableCell className="font-medium">
                                        #{complaint.id}
                                    </TableCell>
                                    <TableCell className="font-medium max-w-[240px] truncate">
                                        {complaint.title}
                                    </TableCell>
                                    <TableCell className="max-w-[300px] truncate text-muted-foreground">
                                        {complaint.description}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            status={complaint.status}
                                        />
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {complaint.createdAt
                                            ? new Date(
                                                  complaint.createdAt,
                                              ).toLocaleDateString()
                                            : "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <OptionsButton
                                            options={[
                                                {
                                                    name: "View Details",
                                                    icon: (
                                                        <Eye className="w-4 h-4" />
                                                    ),
                                                    handler: () => {
                                                        setSelectedComplaint(
                                                            complaint,
                                                        );
                                                        setOpenViewDialog(true);
                                                    },
                                                },
                                                {
                                                    name: "Delete",
                                                    icon: (
                                                        <Trash2 className="w-4 h-4 text-destructive" />
                                                    ),
                                                    handler: () => {
                                                        setSelectedComplaint(
                                                            complaint,
                                                        );
                                                        setOpenDeleteDialog(
                                                            true,
                                                        );
                                                    },
                                                },
                                            ]}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}
export default Complaints;
