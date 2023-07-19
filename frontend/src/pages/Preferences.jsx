import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../api.js";

const button =
    "rounded border border-[#14275E] text-[#14275E] px-3 py-2 text-sm disabled:opacity-40 hover:bg-blue-50";
export default function Preferences() {

    const [branches, setBranches] = useState([]);
    const [choices, setChoices] = useState([]);
    const [locked, setLocked] = useState(false);
    const [closed, setClosed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [dirty, setDirty] = useState(false);
    useEffect(() => {
        async function load() {
            try {
                if (!(await api("/candidate/profile"))) throw Error("Save your profile before choosing a branch.");
                const [available, rows, status] = await Promise.all([
                    api("/branches"),
                    api("/preferences"),
                    api("/counselling/status")
                ]);
                setBranches(available);
                setChoices(rows.map((p) => p.Branch));
                setLocked(rows.some((p) => p.locked));
                setClosed(status.status !== "not run");
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);
    const readOnly = closed || locked;
    function update(list) {
        if (readOnly || busy) return;
        setChoices(list);
        setDirty(true);
    }
    function move(index, delta) {
        const list = [...choices];
        const target = index + delta;
        if (target < 0 || target >= list.length) return;
        [list[index], list[target]] = [list[target], list[index]];
        update(list);
    }
    async function save(final) {
        if (readOnly || busy || !choices.length) return;
        if (final && !window.confirm("Submit this order permanently? You cannot edit locked choices.")) return;
        setBusy(true);
        try {
            const branchIds = choices.map((b) => b.id);
            await api("/preferences", { method: "PUT", body: { branchIds } });
            setDirty(false);
            if (final) {
                await api("/preferences/submit", {
                    method: "POST",
                    body: { branchIds }
                });
                setLocked(true);
            }
            toast.success(final ? "Preferences locked" : "Draft saved");
        } catch (e) {
            toast.error(e.message);
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className="bg-[#f1efef] py-10 px-4 min-h-[60vh]">
            <div className="max-w-6xl mx-auto space-y-5">
                <div className="flex flex-wrap justify-between gap-3 items-center">
                    <h1 className="text-2xl font-semibold text-[#14275E]">Branch preferences</h1>
                    <Link
                        to="/dashboard"
                        className="underline text-blue-700"
                        onClick={(e) => {
                            if (dirty && !confirm("Leave without saving changes?")) e.preventDefault();
                        }}
                    >
                        Back to Dashboard
                    </Link>
                </div>
                {loading ? (
                    <p>Loading choices…</p>
                ) : error ? (
                    <p role="alert">{error}</p>
                ) : (
                    <>
                        <p className="bg-white p-4 rounded shadow-sm" role="status">
                            {locked
                                ? "Submitted and locked"
                                : closed
                                  ? "Preference entry closed"
                                  : "Choice 1 is your highest priority. Save a draft to continue later. Once submitted, choices are locked."}
                        </p>
                        <div className={readOnly ? "" : "grid lg:grid-cols-2 gap-5"}>
                            {!readOnly && (
                                <section className="bg-white p-5 rounded shadow">
                                    <h2 className="font-medium text-lg text-[#14275E]">Available branches</h2>
                                    {!branches.length && <p>No branches configured yet.</p>}
                                    {branches.map((b) => {
                                        const added = choices.some((c) => c.id === b.id);
                                        return (
                                            <div
                                                key={b.id}
                                                className="flex items-center justify-between gap-3 py-4 border-b border-gray-200"
                                            >
                                                <div>
                                                    <b>{b.name}</b>
                                                    <p className="text-sm text-gray-600">{b.institute}</p>
                                                </div>
                                                <button
                                                    disabled={added || busy}
                                                    className={button}
                                                    onClick={() => update([...choices, b])}
                                                >
                                                    {added ? "Added" : "Add"}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </section>
                            )}
                            <section className="bg-white p-5 rounded shadow">
                                <h2 className="font-medium text-lg text-[#14275E]">
                                    My preferences ({choices.length})
                                </h2>
                                {!choices.length && <p className="mt-4 text-gray-600">No branches selected.</p>}
                                {choices.map((b, i) => (
                                    <div
                                        key={b.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-gray-200"
                                    >
                                        <div>
                                            <b>
                                                {i + 1}. {b.name}
                                            </b>
                                            <p className="text-sm text-gray-600">{b.institute}</p>
                                        </div>
                                        {!readOnly && (
                                            <div className="flex gap-2">
                                                <button
                                                    aria-label={"Move " + b.name + " up"}
                                                    className={button}
                                                    disabled={busy || !i}
                                                    onClick={() => move(i, -1)}
                                                >
                                                    ↑
                                                </button>
                                                <button
                                                    aria-label={"Move " + b.name + " down"}
                                                    className={button}
                                                    disabled={busy || i === choices.length - 1}
                                                    onClick={() => move(i, 1)}
                                                >
                                                    ↓
                                                </button>
                                                <button
                                                    className="text-red-700 text-sm"
                                                    disabled={busy}
                                                    onClick={() => update(choices.filter((c) => c.id !== b.id))}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {!readOnly && (
                                    <div className="mt-5 flex flex-wrap items-center gap-3">
                                        <button
                                            className={button}
                                            disabled={!choices.length || busy}
                                            onClick={() => save(false)}
                                        >
                                            Save draft
                                        </button>
                                        <button
                                            className="bg-[#14275E] rounded text-white px-4 py-2 disabled:opacity-40"
                                            disabled={!choices.length || busy}
                                            onClick={() => save(true)}
                                        >
                                            Submit &amp; lock
                                        </button>
                                        <span className="text-sm">
                                            {busy ? "Saving…" : dirty ? "Unsaved changes" : ""}
                                        </span>
                                    </div>
                                )}
                            </section>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}