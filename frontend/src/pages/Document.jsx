import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../api.js";

export default function Documents() {

    const [data, setData] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    async function load() {
        try {
            setData(await api("/candidate/proofs"));
            setError("");
        } catch (e) {
            setError(e.message);
        }
    }
    useEffect(() => {
        load();
    }, []);
    async function act(kind, file) {
        if (busy) return;
        if (kind && !file) return;
        if (!kind && !window.confirm("Submit and lock your profile and documents for review?")) return;
        setBusy(true);
        try {
            if (kind) {
                if (file.size > 3 * 1024 * 1024) throw Error("Maximum size is 3 MB.");
                const body = new FormData();
                body.append("document", file);
                await api("/candidate/proofs/" + kind, { method: "PUT", body });
            } else await api("/candidate/submit", { method: "POST" });
            toast.success(kind ? "PDF uploaded" : "Application submitted");
            await load();
        } catch (e) {
            toast.error(e.message);
        } finally {
            setBusy(false);
        }
    }
    async function download(doc) {
        try {
            const blob = await api("/candidate/proofs/" + doc.id, {
                responseType: "blob"
            });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = doc.kind + ".pdf";
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } catch (e) {
            toast.error(e.message);
        }
    }
    const locked = data?.candidate.submitted || data?.candidate.verified;
    return (
        <main className="max-w-3xl mx-auto p-5 my-8 space-y-5 bg-white shadow rounded">
            <Link to="/dashboard" className="underline text-blue-700">
                Back to dashboard
            </Link>
            <h1 className="text-2xl text-[#14275E]">Application documents</h1>
            {error ? (
                <p role="alert">
                    {error}{" "}
                    <Link className="underline" to="/profile">
                        View profile
                    </Link>
                </p>
            ) : !data ? (
                <p>Loading…</p>
            ) : (
                <>
                    <p>
                        {data.candidate.verified
                            ? "Verified"
                            : locked
                              ? "Submitted for review"
                              : "Upload one PDF per item, up to 3 MB each. Replacing a file requires a new review."}
                    </p>
                    {data.required.map((kind) => {
                        const doc = data.documents.find((d) => d.kind === kind);
                        return (
                            <section key={kind} className="border-b border-gray-200 py-4 space-y-2">
                                <h2 className="font-semibold">
                                    {kind} certificate · {doc?.state || "Missing"}
                                </h2>
                                {doc?.note && <p className="text-red-700">{doc.note}</p>}
                                {doc && (
                                    <button onClick={() => download(doc)} className="underline text-blue-700">
                                        Download current PDF
                                    </button>
                                )}
                                {!locked && (
                                    <input
                                        className="block max-w-full file:bg-blue-50 file:p-2"
                                        type="file"
                                        aria-label={kind}
                                        disabled={busy}
                                        accept=".pdf,application/pdf"
                                        onChange={(e) => {
                                            act(kind, e.target.files[0]);
                                            e.target.value = "";
                                        }}
                                    />
                                )}
                            </section>
                        );
                    })}
                    {!locked && (
                        <button
                            disabled={busy}
                            onClick={() => act()}
                            className="bg-[#14275E] text-white p-3 rounded disabled:opacity-50"
                        >
                            {busy ? "Saving…" : "Submit application"}
                        </button>
                    )}
                </>
            )}
        </main>
    );
}