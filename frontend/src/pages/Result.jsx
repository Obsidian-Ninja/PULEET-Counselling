import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../api.js";

const Row = ({label, value}) => {
    return <div className="flex justify-between border-b border-gray-100 py-2 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium text-right">{value ?? "-"}</span>
    </div>;
};

const seatTypeLabel = (type) => {
    return type === "OPEN" ? "Open (General) seat" :  `${type} reserved seat`;
};

const Result = () => {

    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        api("/results/me")
            .then(setData)
            .catch((e) => setError(e.message));
    }, []);
    const { candidate, allotment: a } = data || {};
    const active = a && a.decision !== "Withdrawn";
    async function decide(decision) {
        if (busy || !confirm(decision === "Accepted" ? "Accept this seat?" : "Permanently withdraw this seat?"))
            return;
        setBusy(true);
        try {
            const result = await api("/results/decision", {
                method: "POST",
                body: { decision, roundNo: a.roundNo }
            });
            setData({ ...data, allotment: { ...a, decision: result.decision } });
            toast.success("Decision recorded");
        } catch (e) {
            toast.error(e.message);
        } finally {
            setBusy(false);
        }
    }
    async function download() {
        setBusy(true);
        try {
            const blob = await api("/results/me/pdf", { responseType: "blob" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "PULEET-" + (active ? "Allotment-" : "Result-") + candidate.applicationNo + ".pdf";
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(link.href), 2000);
        } catch (e) {
            toast.error(e.message);
        } finally {
            setBusy(false);
        }
    }
    const button = "rounded bg-[#14275E] text-white px-4 py-2 disabled:opacity-50";
    return (
        <div className="bg-[#f1efef] py-10 px-4 min-h-[60vh]">
            <div className="max-w-3xl mx-auto space-y-5">
                <div className="flex flex-wrap justify-between gap-3 items-center">
                    <h1 className="text-2xl font-semibold text-[#14275E]">Counselling result</h1>
                    <Link className="underline text-blue-700" to="/dashboard">
                        Back to Dashboard
                    </Link>
                </div>
                {error ? (
                    <p role="alert">{error}</p>
                ) : !data ? (
                    <p>Loading result…</p>
                ) : (
                    <>
                        <section className="rounded shadow bg-white p-6">
                            <h2 className="text-lg text-[#14275E] font-medium">Candidate details</h2>
                            <Row label="Application number" value={candidate.applicationNo} />
                            <Row label="Name" value={candidate.fullName} />
                            <Row label="Roll number" value={candidate.puleetRollNo} />
                            <Row label="Category" value={candidate.category} />
                            <Row label="Rank" value={candidate.examRank} />
                        </section>
                        <section className="rounded shadow bg-white p-6">
                            {!a ? (
                                <p>No seat was allotted in the published results.</p>
                            ) : (
                                <>
                                    <h2 className="text-lg text-[#14275E] font-medium">
                                        Round {a.roundNo} · {a.decision}
                                    </h2>
                                    {!active && (
                                        <p className="my-3 text-red-700">
                                            This seat has been released. The details below are historical.
                                        </p>
                                    )}
                                    <Row label="Institute" value={a.institute} />
                                    <Row label="Branch" value={a.branch} />
                                    <Row label="Seat type" value={seatTypeLabel(a.seatType)} />
                                    <Row label="Preference number" value={a.choiceNo} />
                                </>
                            )}
                        </section>
                        <div className="flex flex-wrap gap-3">
                            <button className={button} disabled={busy} onClick={download}>
                                {active ? "Download allotment letter" : "Download result PDF"}
                            </button>
                            {a?.decision === "Offered" && (
                                <button className={button} disabled={busy} onClick={() => decide("Accepted")}>
                                    Accept seat
                                </button>
                            )}
                            {(a?.decision === "Offered" || (a?.decision === "Accepted" && a.canRelease)) && (
                                <button
                                    className="p-2 text-red-700 underline"
                                    disabled={busy}
                                    onClick={() => decide("Withdrawn")}
                                >
                                    Withdraw seat
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
export default Result;