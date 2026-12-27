import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    CheckCircle2,
    ClipboardCheck,
    Clock,
    Loader2,
    MailOpen,
} from "lucide-react";
import MentorCard from "./mentor-card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetUserData } from "@/api/user";
import { useGetComplaints } from "@/api/complaint";

function Dashboard() {
    const navigate = useNavigate();
    const { data, isLoading, error } = useGetUserData();
    const { data: complaintsData } = useGetComplaints({
        size: "100",
        status: "ALL",
        studentDepartment: "ALL",
        studentSection: "ALL",
    });

    const complaints = useMemo(
        () => complaintsData?.pages.flat() ?? [],
        [complaintsData],
    );

    const stats = useMemo(() => {
        let pending = 0;
        let inProgress = 0;
        let resolved = 0;
        for (const c of complaints) {
            if (c.status === "PENDING") pending++;
            else if (c.status === "IN_PROGRESS") inProgress++;
            else if (c.status === "RESOLVED") resolved++;
        }
        return { total: complaints.length, pending, inProgress, resolved };
    }, [complaints]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64 gap-2 text-muted-foreground p-6">
                <Loader2 className="animate-spin h-4 w-4" /> Loading...
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="text-destructive p-6">Failed to load mentor data</div>
        );
    }

    return (
        <div className="w-full p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-poppins tracking-tight">
                        Mentor Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Profile, assigned sections, and scoped grievance metrics
                    </p>
                </div>
                <Button
                    onClick={() => navigate("/mentor/complaints")}
                    className="gap-2"
                >
                    <ClipboardCheck className="w-4 h-4" />
                    Review Complaints
                </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="py-4 gap-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Assigned Complaints
                        </CardTitle>
                        <MailOpen className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            From your assigned sections
                        </p>
                    </CardContent>
                </Card>

                <Card className="py-4 gap-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Needs Attention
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
                        <p className="text-xs text-muted-foreground mt-1">
                            Completed grievances
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
                <div className="xl:col-span-1">
                    <MentorCard mentor={data} />
                </div>

                <div className="xl:col-span-2">
                    <Card className="w-full py-0 h-full overflow-hidden gap-0">
                        <div className="px-6 py-4 border-b">
                            <h2 className="font-semibold text-base">
                                Assigned Departments &amp; Sections
                            </h2>
                        </div>
                        <Table>
                            <TableHeader className="bg-primary">
                                <TableRow className="hover:bg-primary">
                                    <TableHead className="text-primary-foreground font-bold font-poppins">
                                        Department
                                    </TableHead>
                                    <TableHead className="text-primary-foreground font-bold font-poppins">
                                        Assigned Sections
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.mentorDetails?.assignedDepartments
                                    ?.length ? (
                                    data.mentorDetails.assignedDepartments.map(
                                        (dept) => (
                                            <TableRow key={dept.code}>
                                                <TableCell className="font-semibold">
                                                    <Badge variant="outline">
                                                        {dept.code}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {dept.sections
                                                            ?.length ? (
                                                            dept.sections.map(
                                                                (sec) => (
                                                                    <Badge
                                                                        key={
                                                                            sec
                                                                        }
                                                                        variant="outline"
                                                                        className="bg-muted/50"
                                                                    >
                                                                        Section{" "}
                                                                        {sec}
                                                                    </Badge>
                                                                ),
                                                            )
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">
                                                                No sections
                                                                assigned
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ),
                                    )
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={2}
                                            className="text-center text-muted-foreground py-8"
                                        >
                                            No assigned departments or sections
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
