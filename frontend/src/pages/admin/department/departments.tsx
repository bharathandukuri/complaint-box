import { useState } from "react";
import { useGetAllDepartments } from "@/api/department";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import type { Department } from "@/types/department";
import { Button } from "@/components/ui/button";
import OptionsButton from "@/components/options-button";
import AddDepartmentDialog from "./add-department-dialog";
import DeleteDepartmentDialog from "./delete-department-dialog";
import EditDepartmentDialog from "./edit-department-dialog";

function Departments() {
    const {
        refetch: fetchDepartments,
        data: departments = [],
        isLoading: isDepartmentsLoading,
        error: departmentsError,
    } = useGetAllDepartments();

    const [selected, setSelected] = useState<Department | null>(null);
    const [editDialog, setEditDialog] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState(false);

    function onEdit(department: Department) {
        setSelected(department);
        setEditDialog(true);
    }

    function onDelete(department: Department) {
        setSelected(department);
        setDeleteDialog(true);
    }

    return (
        <div className="flex flex-col p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-poppins tracking-tight">
                        Departments
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage academic departments and their class sections
                    </p>
                </div>
                <AddDepartmentDialog />
            </div>

            <DeleteDepartmentDialog
                department={selected}
                open={deleteDialog}
                setOpen={setDeleteDialog}
                setDepartment={setSelected}
            />

            <EditDepartmentDialog
                department={selected}
                setDepartment={setSelected}
                open={editDialog}
                setOpen={setEditDialog}
            />

            <Card className="w-full py-0 overflow-hidden">
                <Table>
                    <TableHeader className="bg-primary">
                        <TableRow className="hover:bg-primary">
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Code
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Name
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins">
                                Sections
                            </TableHead>
                            <TableHead className="text-primary-foreground font-bold font-poppins text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {isDepartmentsLoading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="py-10 text-center"
                                >
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                        <Loader2 className="animate-spin w-4 h-4" />
                                        Loading departments...
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : departmentsError ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="py-10 text-center"
                                >
                                    <div className="flex flex-col items-center gap-3 text-destructive text-sm">
                                        <span>
                                            {departmentsError.response?.data
                                                .message ??
                                                departmentsError.message}
                                        </span>
                                        <Button
                                            size="sm"
                                            onClick={() => fetchDepartments()}
                                        >
                                            Retry
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : departments.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="py-12 text-center text-muted-foreground"
                                >
                                    No departments found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            departments.map((department) => (
                                <TableRow key={department.code}>
                                    <TableCell className="font-semibold">
                                        <Badge variant="outline">
                                            {department.code}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {department.name}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1.5">
                                            {department.sections?.length ? (
                                                department.sections.map((s) => (
                                                    <Badge
                                                        key={s.name}
                                                        variant="outline"
                                                        className="bg-muted/50"
                                                    >
                                                        Section {s.name}
                                                    </Badge>
                                                ))
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    No sections
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <OptionsButton
                                            loading={false}
                                            options={[
                                                {
                                                    name: "Edit",
                                                    icon: (
                                                        <Pencil className="w-4 h-4" />
                                                    ),
                                                    handler: () =>
                                                        onEdit(department),
                                                },
                                                {
                                                    name: "Delete",
                                                    icon: (
                                                        <Trash2 className="w-4 h-4 text-destructive" />
                                                    ),
                                                    handler: () =>
                                                        onDelete(department),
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

export default Departments;
