import { useState, Suspense, memo } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { ComplaintType } from "@/types/complaint-type";
import FormView from "@/components/form/form-view";
import { useGetComplaintTypes } from "@/api/complaint-type";
import Dialog from "@/components/dialog";
import { useSubmitComplaintWithFileUpload } from "@/api/complaint";
import { toast } from "sonner";
import { queryClient } from "@/main";

const ComplaintList = memo(
    ({
        complaints,
        onSelect,
        selectedId,
    }: {
        complaints: ComplaintType[];
        onSelect: (c: ComplaintType) => void;
        selectedId: number | null;
    }) => {
        if (!complaints || complaints.length === 0)
            return (
                <div className="text-center text-muted-foreground py-10">
                    No complaint types found.
                </div>
            );

        return (
            <ul className="space-y-3">
                {complaints.map((c) => (
                    <Card
                        key={c.id}
                        className={`p-4 gap-1 cursor-pointer transition border ${
                            selectedId === c.id
                                ? "border-primary bg-primary/10"
                                : "border-border"
                        } hover:bg-muted/60`}
                        onClick={() => onSelect(c)}
                    >
                        <h3 className="font-semibold text-sm">{c.title}</h3>
                        <p className="text-xs text-muted-foreground">
                            {c.description}
                        </p>
                    </Card>
                ))}
            </ul>
        );
    },
);

function StepTracker({ step }: { step: "select" | "details" | "form" }) {
    const steps = ["Select Type", "Details", "Form"];
    const currentIndex = step === "select" ? 0 : step === "details" ? 1 : 2;

    return (
        <div className="flex items-center gap-3 mb-2">
            {steps.map((label, idx) => (
                <div key={label} className="flex items-center gap-2 flex-1">
                    <div
                        className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center border shrink-0 ${
                            idx <= currentIndex
                                ? "bg-primary text-primary-foreground border-primary"
                                : "border-border text-muted-foreground"
                        }`}
                    >
                        {idx + 1}
                    </div>
                    <span
                        className={`text-xs sm:text-sm whitespace-nowrap ${
                            idx <= currentIndex
                                ? "font-semibold text-foreground"
                                : "text-muted-foreground"
                        }`}
                    >
                        {label}
                    </span>
                    {idx < steps.length - 1 && (
                        <div
                            className={`flex-1 h-[2px] ${
                                idx < currentIndex
                                    ? "bg-primary"
                                    : "bg-border"
                            }`}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

export default function NewComplaintForm({
    open,
    setOpen,
}: {
    open: boolean;
    setOpen: (open: boolean) => void;
}) {
    const [search, setSearch] = useState("");
    const [selectedComplaint, setSelectedComplaint] =
        useState<ComplaintType | null>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [anonymous, setAnonymous] = useState(false);
    const [detailsError, setDetailsError] = useState<string | null>(null);
    const [step, setStep] = useState<"select" | "details" | "form">("select");

    const {
        data: complaints = [],
        isLoading,
        isError,
        refetch,
    } = useGetComplaintTypes();

    const filteredComplaints = complaints.filter(
        (c) =>
            c.title.toLowerCase().includes(search.toLowerCase()) ||
            c.description.toLowerCase().includes(search.toLowerCase()),
    );

    const handleSelectComplaint = (c: ComplaintType) => {
        setSelectedComplaint(c);
        setDetailsError(null);
        setStep("details");
    };

    const {
        mutate,
        isPending,
        isError: isSubmitError,
        error: submitError,
    } = useSubmitComplaintWithFileUpload();

    const handleDetailsNext = () => {
        if (!title.trim() || !description.trim()) {
            setDetailsError("Please provide both a title and a description.");
            return;
        }
        setDetailsError(null);
        setStep("form");
    };

    return (
        <Dialog
            open={open}
            onOpenChange={setOpen}
            header="Lodge New Complaint"
            className="sm:max-w-2xl max-h-[90vh] overflow-y-auto scrollbar"
            body={
                <div className="flex flex-col gap-5 pb-2">
                    {step === "select" && (
                        <>
                            <StepTracker step="select" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search complaint categories..."
                            />
                            {isLoading && (
                                <div className="flex gap-2 items-center justify-center py-8 text-muted-foreground">
                                    <Loader2 className="animate-spin h-4 w-4" />{" "}
                                    Loading complaint types...
                                </div>
                            )}
                            {isError && (
                                <div className="text-destructive flex flex-col items-center gap-2 py-6">
                                    <span className="text-sm">
                                        Failed to load complaint types.
                                    </span>
                                    <Button
                                        size="sm"
                                        onClick={() => refetch()}
                                    >
                                        Retry
                                    </Button>
                                </div>
                            )}
                            {!isLoading && !isError && (
                                <ComplaintList
                                    complaints={filteredComplaints}
                                    onSelect={handleSelectComplaint}
                                    selectedId={selectedComplaint?.id ?? null}
                                />
                            )}
                        </>
                    )}

                    {step === "details" && selectedComplaint && (
                        <>
                            <StepTracker step="details" />
                            <Card className="p-5 flex flex-col gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="complaint-title">
                                        Complaint Title
                                    </Label>
                                    <Input
                                        id="complaint-title"
                                        placeholder="Short summary of the issue"
                                        value={title}
                                        onChange={(e) => {
                                            setTitle(e.target.value);
                                            if (detailsError)
                                                setDetailsError(null);
                                        }}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="complaint-description">
                                        Complaint Description
                                    </Label>
                                    <Textarea
                                        id="complaint-description"
                                        rows={4}
                                        placeholder="Provide detailed context for the reviewer..."
                                        value={description}
                                        onChange={(e) => {
                                            setDescription(e.target.value);
                                            if (detailsError)
                                                setDetailsError(null);
                                        }}
                                    />
                                </div>

                                <div className="flex items-center justify-between rounded-lg border p-3 bg-muted/20">
                                    <div>
                                        <p className="text-sm font-medium">
                                            Submit Anonymously
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Hide your roll number from reviewers
                                        </p>
                                    </div>
                                    <Switch
                                        checked={anonymous}
                                        onCheckedChange={setAnonymous}
                                    />
                                </div>

                                {detailsError && (
                                    <p className="text-xs text-destructive font-medium">
                                        {detailsError}
                                    </p>
                                )}

                                <div className="flex gap-2 justify-end pt-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => setStep("select")}
                                    >
                                        Back
                                    </Button>
                                    <Button onClick={handleDetailsNext}>
                                        Next
                                    </Button>
                                </div>
                            </Card>
                        </>
                    )}

                    {step === "form" && selectedComplaint && (
                        <>
                            <StepTracker step="form" />
                            <Card className="p-4 flex flex-col gap-4">
                                <div className="flex justify-start">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setStep("details")}
                                    >
                                        &larr; Edit Basic Details
                                    </Button>
                                </div>
                                <Suspense fallback={<div>Loading form...</div>}>
                                    <FormView
                                        form={{
                                            ...selectedComplaint,
                                            isSubmitting: isPending,
                                            error: isSubmitError
                                                ? (submitError?.response?.data
                                                      ?.message ??
                                                  submitError?.message ??
                                                  "Submission failed.")
                                                : undefined,
                                            onSubmit: (e) => {
                                                mutate(
                                                    {
                                                        title: title.trim(),
                                                        description:
                                                            description.trim(),
                                                        anonymous,
                                                        meta: e,
                                                        complaintTypeId:
                                                            selectedComplaint.id,
                                                    },
                                                    {
                                                        onSuccess: () => {
                                                            toast.success(
                                                                "Complaint submitted successfully",
                                                            );
                                                            queryClient.invalidateQueries(
                                                                {
                                                                    queryKey: [
                                                                        "complaints",
                                                                        "student",
                                                                    ],
                                                                },
                                                            );
                                                            queryClient.invalidateQueries(
                                                                {
                                                                    queryKey: [
                                                                        "users",
                                                                        "me",
                                                                    ],
                                                                },
                                                            );
                                                            setOpen(false);
                                                        },
                                                    },
                                                );
                                            },
                                        }}
                                        mode="production"
                                    />
                                </Suspense>
                            </Card>
                        </>
                    )}
                </div>
            }
        />
    );
}
