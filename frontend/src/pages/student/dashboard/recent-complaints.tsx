import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import type { Complaint } from "@/types/complaint";

export default function RecentComplaintsTable({
    recentComplaints,
}: {
    recentComplaints: Complaint[];
}) {
    const navigate = useNavigate();

    if (!recentComplaints || recentComplaints.length === 0) {
        return (
            <Card className="rounded-2xl shadow-md">
                <CardHeader>
                    <CardTitle className="text-lg">Recent Complaints</CardTitle>
                </CardHeader>
                <CardContent className="py-8 text-center text-muted-foreground text-sm">
                    No recent complaints filed yet.
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full rounded-2xl shadow-md py-0 overflow-hidden gap-0">
            <div className="flex items-center justify-between px-6 py-4 border-b">
                <h2 className="text-lg font-semibold">Recent Complaints</h2>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/student/complaints")}
                >
                    View all
                </Button>
            </div>
            <Table>
                <TableHeader className="bg-primary">
                    <TableRow className="hover:bg-primary">
                        <TableHead className="text-primary-foreground font-bold font-poppins">
                            Title
                        </TableHead>
                        <TableHead className="text-primary-foreground font-bold font-poppins">
                            Status
                        </TableHead>
                        <TableHead className="text-primary-foreground font-bold font-poppins text-right">
                            Created At
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {recentComplaints.map((c) => (
                        <TableRow key={c.id}>
                            <TableCell className="font-medium max-w-[360px] truncate">
                                {c.title}
                            </TableCell>
                            <TableCell>
                                <StatusBadge status={c.status} />
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground">
                                {c.createdAt
                                    ? new Date(c.createdAt).toLocaleDateString()
                                    : "-"}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    );
}
