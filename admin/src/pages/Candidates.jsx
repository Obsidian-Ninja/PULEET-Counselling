import Review, { download } from "./Review.jsx";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api,{ errorMessage } from "../api.js";

const Candidates = () => {
    const [reviewId, setReviewId] = useState(null);

    const [candidates, setCandidates] = useState([]);
    const [edits, setEdits] = useState({});
    const [search, setSearch] = useState("");
    const [onlyUnVerified, setOnlyUnVerified] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const {data} = await api.get("/admin/candidates");
            setCandidates(data);

        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const field = (c, name) => edits[c.id]?.[name] ?? c[name] ?? "";

    const change = (id, name, value) => {
        setEdits((old) => ({
            ...old,
            [id]: { ...old[id], [name]: value },
        }));
    };

    const save = async (c) => {
        try {
            await api.put(`/admin/candidates/${c.id}/marks`, {
                puleetRollNo: String(field(c, "puleetRollNo")),
                examMarks: field(c, "examMarks"),
            });

            toast.success("Saved! 🎉");

            setEdits((old) => {
                const updated = { ...old };
                delete updated[c.id];
                return updated;
            });

            load();

        } catch (error) {
            toast.error(errorMessage(error));
        }
    };



    const shown = candidates.filter((c) => {
        const matchesSearch = `${c.fullName} ${c.applicationNo || ""} ${c.puleetRollNo || ""}`
            .toLowerCase()
            .includes(search.toLowerCase());

        return matchesSearch && (!onlyUnVerified || !c.verified);
    });

    if (loading) return <p>Loading...</p>;

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-[#14275E]">Candidates</h1>
            <button className="underline text-blue-700" onClick={() => download("/admin/merit.csv", "verified-merit.csv")}>Export verified merit list</button>
            {reviewId && <Review key={reviewId} id={reviewId} close={() => { setReviewId(null); load(); }} />}

            <div className="flex items-center gap-4">
                <input type="text" 
                placeholder="Search by name, application no. or roll no. ..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E] w-96 bg-white"
                />

                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox"
                    checked={onlyUnVerified}
                    onChange={(e) => setOnlyUnVerified(e.target.checked)}
                    />
                    Show only unverified
                </label>

                <span className="text-sm text-gray-500">{shown.length} candidates</span>
            </div>

            <div className="bg-white rounded-md shadow-sm overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-100">
                         <tr>
                            {["App. No", "Name", "DOB", "Category", "Roll No", "Marks", "Rank", "Status", "Actions"].map((heading) => (
                                <th key={heading} className="px-3 py-3">{heading}</th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {shown.map((c) => (
                            <tr key={c.id} className="border-t border-gray-200">
                                <td className="px-3 py-2 whitespace-nowrap">{c.applicationNo || "-"}</td>
                                <td className="px-3 py-2">{c.fullName}</td>
                                <td className="px-3 py-2 whitespace-nowrap">{c.dateOfBirth || "-"}</td>
                                <td className="px-3 py-2">{c.category || "-"}</td>

                                <td className="px-3 py-2">
                                    <input
                                        value={field(c, "puleetRollNo")}
                                        onChange={(e) => change(c.id, "puleetRollNo", e.target.value)}
                                        className="border border-gray-300 px-2 py-1 rounded-md w-28 outline-none focus:border-[#14275E]"
                                    />
                                </td>

                                <td className="px-3 py-2">
                                    <input
                                        type="number"
                                        value={field(c, "examMarks")}
                                        onChange={(e) => change(c.id, "examMarks", e.target.value)}
                                        className="border border-gray-300 px-2 py-1 rounded-md w-24 outline-none focus:border-[#14275E]"
                                    />
                                </td>

                                <td className="px-3 py-2 font-semibold">{c.examRank ?? "-"}</td>

                                <td className="px-3 py-2">
                                    <span className={`px-2 py-1 rounded-full text-xs ${
                                        c.verified
                                            ? "bg-green-100 text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                    }`}>
                                        {c.verified ? "Verified" : c.submitted ? "Submitted" : "Draft"}
                                    </span>
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap space-x-2">
                                    <button
                                        onClick={() => save(c)}
                                        disabled={!edits[c.id]}
                                        className="bg-[#14275E] text-white px-3 py-1 rounded-md hover:bg-[#1c3478] disabled:opacity-40"
                                    >
                                        Save
                                    </button>

                                    <button
                                        onClick={() => { setReviewId(c.id); window.scrollTo(0, 0); }}
                                        className="border border-[#14275E] text-[#14275E] px-3 py-1 rounded-md hover:bg-gray-100"
                                    >
                                        Review
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {!shown.length && (
                            <tr>
                                <td colSpan="9" className="px-3 py-6 text-center text-gray-500">
                                    No candidates found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
};

export default Candidates;