import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../api.js";

export async function download(path, name) {
    try {
        const { data } = await api.get(path, { responseType: "blob" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(data);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
        toast.error("Download failed. Check your session.");
    }
}
export default function Review({ id, close }) {

    const [details, setDetails] = useState(null);
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        let active = true;
        api.get("/admin/candidates/" + id)
            .then((r) => {
                if (active) setDetails(r.data);
            })
            .catch((e) => {
                if (active) toast.error(errorMessage(e));
            });
        return () => {
            active = false;
        };
    }, [id]);
    async function save(path, body) {
        setBusy(true);
        try {
            await api.put("/admin/" + path, body);
            toast.success("Decision recorded");
            const { data } = await api.get("/admin/candidates/" + id);
            setDetails(data);
        } catch (e) {
            toast.error(errorMessage(e));
        } finally {
            setBusy(false);
        }
    }
    function decide(doc, state) {
        const note = state === "Rejected" ? window.prompt("Reason for rejection") : null;
        if (state === "Rejected" && !note?.trim()) return;
        save("proofs/" + doc.id, { state, note, version: doc.updatedAt });
    }
    const c = details?.candidate;
    const ready = details?.required.every((k) =>
        details.documents.some((d) => d.kind === k && d.state === "Approved")
    );
    return (
        <section className="p-5 bg-white shadow rounded space-y-4">
            <button className="underline" disabled={busy} onClick={close}>
                Close and refresh list
            </button>
            {c && (
                <>
                    <h2 className="text-xl text-[#14275E]">
                        {c.fullName} · {c.verified ? "Verified" : c.submitted ? "Awaiting review" : "Draft"}
                    </h2>
                    <dl className="grid md:grid-cols-2 gap-2 text-sm">
                        {Object.entries(c)
                            .filter(
                                ([key]) =>
                                    !["id", "userId", "createdAt", "updatedAt", "submitted", "verified"].includes(
                                        key
                                    )
                            )
                            .map(([key, value]) => (
                                <div className="break-words" key={key}>
                                    <dt className="text-gray-500 capitalize">{key.replace(/([A-Z])/g, " $1")}</dt>
                                    <dd>{value ?? "—"}</dd>
                                </div>
                            ))}
                    </dl>
                    {details.required.map((kind) => {
                        const doc = details.documents.find((d) => d.kind === kind);
                        return (
                            <div key={kind} className="flex flex-wrap gap-3 border-t py-3">
                                <b>
                                    {kind} · {doc?.state || "Missing"}
                                </b>
                                {doc && (
                                    <button
                                        className="underline"
                                        onClick={() => download("/admin/proofs/" + doc.id, kind + ".pdf")}
                                    >
                                        Download
                                    </button>
                                )}
                                {doc &&
                                    c.submitted &&
                                    !c.verified &&
                                    ["Approved", "Rejected"].map((state) => (
                                        <button
                                            key={state}
                                            className="border rounded px-3"
                                            disabled={busy}
                                            onClick={() => decide(doc, state)}
                                        >
                                            {state === "Approved" ? "Approve" : "Reject"}
                                        </button>
                                    ))}
                                {doc?.note}
                            </div>
                        );
                    })}
                    {c.submitted && !c.verified && (
                        <button
                            className="bg-[#14275E] text-white p-2 rounded disabled:opacity-40"
                            disabled={busy || !ready}
                            onClick={() => {
                                if (
                                    confirm(
                                        "Have you checked eligibility and the claimed category against the applicable rules?"
                                    )
                                )
                                    save("candidates/" + id + "/verify", {
                                        verified: true,
                                        version: c.updatedAt
                                    });
                            }}
                        >
                            Confirm eligibility and verify
                        </button>
                    )}
                    {(c.submitted || c.verified) && (
                        <button
                            className="ml-3 underline"
                            disabled={busy}
                            onClick={() => {
                                if (confirm("Reopen for corrections and invalidate approval?"))
                                    save("candidates/" + id + "/verify", { verified: false });
                            }}
                        >
                            Reopen for corrections
                        </button>
                    )}
                </>
            )}
        </section>
    );
}