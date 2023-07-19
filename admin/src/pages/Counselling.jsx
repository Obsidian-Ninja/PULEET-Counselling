import { useEffect, useState } from "react";
import toast from 'react-hot-toast';
import api, { errorMessage } from "../api.js";


const Counselling = () => {
    const [report, setReport] = useState({ rounds: [], branches: [] });
    const current = report.rounds[0];

    const [status, setStatus] = useState("loading");
    const [allotments, setAllotments] = useState([]);
    const [summary, setSummary] = useState(null);
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            
            setLoading(true);
            const { data } = await api.get("/counselling/rounds");
            setReport(data);
            setStatus(data.status);
            setAllotments(data.rows);

        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    },[]);

    const handleCounsellingActions = async (action, message, successMessage) => {
        if(!window.confirm(message)) return;

        setBusy(true);

        try {
            
            const response = await api.post(`/counselling/${action}`, { version: current?.createdAt, next: status === "published" });
            if(action === "run"){
                setSummary(response.data);
            }

            if(action === "reset"){
                setSummary(null);
            }

            toast.success(successMessage);
            await load();

        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setBusy(false);
        }
    }

    const downloadCSV = async () => {
        try {
            
            const response = await api.get("/counselling/allotments.csv", {
                responseType: "blob",
            });

            const url = window.URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = url;
            link.download = "allotments.csv";
            link.click();

            window.URL.revokeObjectURL(url);

        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    if(loading){
        return <p>Loading ...</p>;
    };

    const statusText = {
        "not run" : "Not Run",
        run : "Run (not yet published)",
        published : "Published",
    };

    const statusColors = {
        "not run": "bg-gray-100 text-gray-700",
        run: "bg-yellow-100 text-yellow-700",
        published: "bg-green-100 text-green-700",
    }

    return(
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-[#14275E]">Counselling</h1>

            <div className="bg-white rounded-md shadow-sm p-5 space-y-4">
                <div className="flex items-center gap-3">
                    <p className="text-gray-500">Current Status: </p>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[status]}`}>
                        {statusText[status] || status}
                    </span>
                </div> 

                <div className="flex flex-wrap gap-3">
                    {(status === "not run" || (status === "published" && report.allowNext)) && (
                        <button
                            className="bg-[#14275E] text-white rounded px-4 py-2"
                            disabled={busy}
                            onClick={() =>
                                handleCounsellingActions(
                                    "run",
                                    "Generate a provisional allocation using the configured rules?",
                                    "Draft created"
                                )
                            }
                        >
                            {status === "published" ? "Run vacancy round" : "Run counselling"}
                        </button>
                    )}
                    {status === "run" && (
                        <>
                            <button
                                disabled={busy}
                                className="bg-green-700 text-white rounded p-2"
                                onClick={() =>
                                    handleCounsellingActions(
                                        "publish",
                                        "Publish this reviewed list? This is final.",
                                        "Published"
                                    )
                                }
                            >
                                Publish results
                            </button>
                            <button
                                disabled={busy}
                                className="border rounded p-2"
                                onClick={() =>
                                    handleCounsellingActions("reset", "Discard only this draft?", "Draft discarded")
                                }
                            >
                                Discard draft
                            </button>
                        </>
                    )}
                </div>
                {report.rounds.map((r) => (
                    <details key={r.number} className="border-t py-2">
                        <summary className="cursor-pointer">
                            Round {r.number} · {r.published ? "Published" : "Draft"} · {r.policy} · {r.considered} considered
                        </summary>
                        <p className="my-2">Vacancies by branch and category</p>
                        {r.vacancies.map((v) => {
                            const b = report.branches.find((x) => x.id === v.branchId);
                            return (
                                <p className="text-sm" key={v.branchId + "-" + v.category}>
                                    {b?.institute} / {b?.name} · {v.category} · {v.remaining} available
                                </p>
                            );
                        })}
                        <p className="my-2">Offer snapshot at allocation</p>
                        {r.offers.map((o) => (
                            <p className="text-sm" key={o.candidateId}>
                                Candidate #{o.candidateId} · Branch #{o.branchId} · {o.seatType} · choice {o.choiceNo} ·{" "}
                                {o.decision}
                            </p>
                        ))}
                    </details>
                ))}

                {summary && (
                    <p className="text-sm bg-gray-50 border border-gray-200 rounded-md p-3">
                        Candidates considered: <b>{summary.candidatesConsidered}</b> |
                        Allotted: <b>{summary.allotted}</b> |
                        Not Allotted: <b>{summary.notAllotted}</b>
                    </p>
                )}
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-medium text-[#14275E]">Allotments ({allotments.length})</h2>

                    <button onClick={downloadCSV}
                        disabled={allotments.length === 0}
                        className="border border-[#14275E] text-[#14275E] px-4 py-2 rounded-md hover:bg-gray-100 disabled:opacity-40"
                    >
                        Download CSV
                    </button>
                </div>

                <div className="bg-white rounded-md shadow-sm overflow-x-auto">
                    <table className="w-full text-left text-sm"> 
                        <thead className="bg-gray-100">
                            <tr>
                                {["Rank", "App. No", "Name", "Category", "Institute", "Branch", "Seat type", "Choice no"].map((heading) => (
                                    <th key={heading} className="px-3 py-3">
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {allotments.map((a) => (
                                <tr key={a.id} className="border-t border-gray-200">
                                    <td className="px-3 py-2 font-semibold">{a.Candidate?.examRank}</td>
                                    <td className="px-3 py-2 whitespace-nowrap">{a.Candidate?.applicationNo}</td>
                                    <td className="px-3 py-2">{a.Candidate?.fullName}</td>
                                    <td className="px-3 py-2">{a.Candidate?.category}</td>
                                    <td className="px-3 py-2">{a.Branch?.institute}</td>
                                    <td className="px-3 py-2">{a.Branch?.name}</td>
                                    <td className="px-3 py-2">{a.seatType}</td>
                                    <td className="px-3 py-2">{a.choiceNo} · R{a.roundNo} · {a.decision}</td>
                                </tr>
                            ))}

                            {allotments.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="px-3 py-6 text-center text-gray-500">
                                        No allotments yet. Run the counselling first.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
};

export default Counselling;
