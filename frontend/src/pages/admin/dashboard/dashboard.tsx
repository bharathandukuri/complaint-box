import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AlertTriangle,
    Building2,
    CheckCircle2,
    Clock,
    FileText,
    Loader2,
    MailOpen,
    Users,
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { ComplaintDetailsDialog } from "@/components/complaint-details-dialog";
import { useGetComplaints } from "@/api/complaint";
import { useGetAllDepartments } from "@/api/department";
import { useGetUsers } from "@/api/user";
import { useGetComplaintTypes } from "@/api/complaint-type";
import type { Complaint } from "@/types/complaint";

const STATUS_COLORS: Record<string, string> = {
    PENDING: "#F59E0B",
    IN_PROGRESS: "#3B82F6",
    RESOLVED: "#10B981",
    REJECTED: "#EF4444",
    ESCALATED: "#A855F7",
};

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [selectedComplaint, setSelectedComplaint] =
        useState<Complaint | null>(null);

    const { data: complaintsData, isLoading: isComplaintsLoading } =
        useGetComplaints({
            size: "100",
            status: "ALL",
            studentDepartment: "ALL",
            studentSection: "ALL",
        });

    const { data: departments = [] } = useGetAllDepartments();
    const { data: complaintTypes = [] } = useGetComplaintTypes();
    const { data: usersData } = useGetUsers({
        size: "100",
        role: "ALL",
        department: "ALL",
        section: "ALL",
    });

    const complaints = useMemo(
        () => complaintsData?.pages.flat() ?? [],
        [complaintsData],
    );
    const users = useMemo(
        () => usersData?.pages.flat() ?? [],
        [usersData],
    );

    const stats = useMemo(() => {
        const counts = {
            total: complaints.length,
            pending: 0,
            inProgress: 0,
            resolved: 0,
            rejected: 0,
            escalated: 0,
        };
        for (const c of complaints) {
            if (c.status === "PENDING") counts.pending++;
            else if (c.status === "IN_PROGRESS") counts.inProgress++;
            else if (c.status === "RESOLVED") counts.resolved++;
            else if (c.status === "REJECTED") counts.rejected++;
            else if (c.status === "ESCALATED") counts.escalated++;
        }
        return counts;
    }, [complaints]);

    const statusChartData = useMemo(
        () =>
            [
                { key: "PENDING", name: "Pending", value: stats.pending },
                {
                    key: "IN_PROGRESS",
                    name: "In Progress",
                    value: stats.inProgress,
                },
                { key: "RESOLVED", name: "Resolved", value: stats.resolved },
                { key: "ESCALATED", name: "Escalated", value: stats.escalated },
                { key: "REJECTED", name: "Rejected", value: stats.rejected },
            ].filter((d) => d.value > 0),
        [stats],
    );

    const departmentChartData = useMemo(() => {
        const map = new Map<string, number>();
        for (const d of departments) {
            map.set(d.code, 0);
        }
        for (const c of complaints) {
            if (c.raisedFromDepartment) {
                map.set(
                    c.raisedFromDepartment,
                    (map.get(c.raisedFromDepartment) ?? 0) + 1,
                );
            }
        }
        return Array.from(map.entries()).map(([code, count]) => ({
            department: code,
            complaints: count,
        }));
    }, [departments, complaints]);

    if (isComplaintsLoading) {
        return (
            <div className="flex items-center justify-center h-64 gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading dashboard overview...
            </div>
        );
    }

    return (
        <div className="p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-poppins tracking-tight">
                        Admin Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Institution-wide grievance analytics and system overview
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="outline"
                        onClick={() => navigate("/admin/complaint-type")}
                    >
                        <FileText className="w-4 h-4 mr-2" />
                        Form Builder
                    </Button>
                    <Button onClick={() => navigate("/admin/complaint")}>
                        <MailOpen className="w-4 h-4 mr-2" />
                        Manage Complaints
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card className="py-4 gap-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Complaints
                        </CardTitle>
                        <MailOpen className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Across {complaintTypes.length} active categories
                        </p>
                    </CardContent>
                </Card>

                <Card className="py-4 gap-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active / Pending
                        </CardTitle>
                        <Clock className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">
                            {stats.pending + stats.inProgress}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {stats.pending} pending · {stats.inProgress} in
                            progress
                        </p>
                    </CardContent>
                </Card>

                <Card className="py-4 gap-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Resolved
                        </CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">
                            {stats.resolved}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3 text-purple-500" />
                            {stats.escalated} escalated · {stats.rejected}{" "}
                            rejected
                        </p>
                    </CardContent>
                </Card>

                <Card className="py-4 gap-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Users & Departments
                        </CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{users.length}</div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {departments.length} academic departments
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="py-5 gap-4">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-base">
                            Complaints by Status
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {statusChartData.length === 0 ? (
                            <div className="h-[260px] flex items-center justify-center text-sm text-muted-foreground">
                                No complaints recorded yet.
                            </div>
                        ) : (
                            <div className="h-[260px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusChartData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius="45%"
                                            outerRadius="75%"
                                            paddingAngle={3}
                                        >
                                            {statusChartData.map((entry) => (
                                                <Cell
                                                    key={entry.key}
                                                    fill={
                                                        STATUS_COLORS[
                                                            entry.key
                                                        ] ?? "#8884d8"
                                                    }
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor:
                                                    "var(--popover)",
                                                borderColor: "var(--border)",
                                                color: "var(--popover-foreground)",
                                                borderRadius: "8px",
                                                fontSize: "12px",
                                            }}
                                            itemStyle={{
                                                color: "var(--popover-foreground)",
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                        <div className="flex flex-wrap justify-center gap-3 mt-2">
                            {statusChartData.map((entry) => (
                                <div
                                    key={entry.key}
                                    className="flex items-center gap-1.5 text-xs"
                                >
                                    <span
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{
                                            backgroundColor:
                                                STATUS_COLORS[entry.key],
                                        }}
                                    />
                                    <span className="text-muted-foreground">
                                        {entry.name}:
                                    </span>
                                    <span className="font-semibold">
                                        {entry.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="py-5 gap-4">
                    <CardHeader className="pb-0">
                        <CardTitle className="text-base">
                            Complaints by Department
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[290px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={departmentChartData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        className="stroke-border"
                                    />
                                    <XAxis
                                        dataKey="department"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <Tooltip
                                        cursor={{
                                            fill: "var(--muted)",
                                            opacity: 0.35,
                                        }}
                                        contentStyle={{
                                            backgroundColor: "var(--popover)",
                                            borderColor: "var(--border)",
                                            color: "var(--popover-foreground)",
                                            borderRadius: "8px",
                                            fontSize: "12px",
                                        }}
                                        itemStyle={{
                                            color: "var(--popover-foreground)",
                                        }}
                                    />
                                    <Bar
                                        dataKey="complaints"
                                        fill="var(--color-primary)"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="py-0 overflow-hidden gap-0">
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h2 className="font-semibold text-base">
                        Recent Grievances
                    </h2>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/admin/complaint")}
                    >
                        View all
                    </Button>
                </div>
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Raised By</TableHead>
                            <TableHead>Dept / Section</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {complaints.slice(0, 5).map((c) => (
                            <TableRow
                                key={c.id}
                                className="cursor-pointer"
                                onClick={() => setSelectedComplaint(c)}
                            >
                                <TableCell className="font-medium">
                                    #{c.id}
                                </TableCell>
                                <TableCell className="max-w-[260px] truncate font-medium">
                                    {c.title}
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
                                <TableCell>
                                    <StatusBadge status={c.status} />
                                </TableCell>
                                <TableCell className="text-right text-muted-foreground text-xs">
                                    {c.createdAt
                                        ? new Date(
                                              c.createdAt,
                                          ).toLocaleDateString()
                                        : "-"}
                                </TableCell>
                            </TableRow>
                        ))}
                        {complaints.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="text-center py-8 text-muted-foreground"
                                >
                                    No complaints found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>

            <ComplaintDetailsDialog
                complaint={selectedComplaint}
                open={!!selectedComplaint}
                onOpenChange={(open) => !open && setSelectedComplaint(null)}
                complaintTypes={complaintTypes}
            />
        </div>
    );
}
