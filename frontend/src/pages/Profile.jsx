import { useEffect, useState } from "react";
import toast from 'react-hot-toast';
import {api} from '../api.js';
import {Link, useNavigate } from 'react-router-dom';

const CATEGORY_LABELS = {
    OPEN: "General (GN)",
    SC: "Scheduled Castes (SC)",
    ST: "Scheduled Tribes (ST)",
    BC: "Backward Classes (BC)",
    SPORTS: "Sports (SP)",
    DEFENCE: "Defence (Def)",
    PWD: "Persons with Disability (PwD)",
    RIOT: "Riots/Terrorist Victims (TV)",
    FF: "Freedom Fighters (FF)",
    EWS: "EWS",
};

const EMPTY = {
    diplomaInstitute: "", diplomaBoard: "", diplomaBranch: "", diplomaYear: "",
    diplomaPercent: "", lowerExam: "", lowerPercent: "",
    fullName: "", fatherName: "", motherName: "", guardianName: "",
    dateOfBirth: "", gender: "", category: "", nationality: "",
    mobile: "", correspondenceAddress: "", permanentAddress: "",
};

const inputClass = "border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E] disabled:bg-gray-100 w-full";

const Field = ({ label, children }) => (
    <label className="flex flex-col gap-1 text-sm text-gray-600">
        {label}
        {children}
    </label>
);

const Profile = () => {

    const navigate = useNavigate();

    const [form, setForm] = useState(EMPTY);
    const [categories, setCategories] = useState([]);
    const [locked, setLocked] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [profile, categories] = await Promise.all([
                    api("/candidate/profile"),
                    api("/seats/categories"),
                ]);

                setCategories(categories);

                if (profile) {
                    const filled = {};
                    for (const key of Object.keys(EMPTY)) {
                        filled[key] = profile[key] ?? "";
                    }
                    setForm(filled);
                    setLocked(profile.verified || profile.submitted);
                }

            } catch (error) {
                toast.error(error.message);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    const change = (name) => (e) => setForm({ ...form, [name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (saving) return;

        if (!/^\d{10}$/.test(form.mobile)) {
            return toast.error("Mobile number must be 10 digits");
        }

        const body = {};
        for (const [key, value] of Object.entries(form)) {
            const clean = String(value).trim();
            if (!clean && ["fullName", "diplomaInstitute", "diplomaBoard", "diplomaBranch", "lowerExam"].includes(key)) {
                return toast.error("Fill in all required fields.");
            }
            if (clean || ["fatherName", "motherName", "guardianName", "correspondenceAddress", "permanentAddress"].includes(key)) body[key] = clean;
        }

        setSaving(true);

        try {
            await api("/candidate/profile", { method: "PUT", body });
            toast.success("Details saved! 🎉");
            navigate("/dashboard");
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <p className="p-10">Loading...</p>;

    return (
        <div className="bg-[#f1efef] py-10 px-5">
            <div className="max-w-3xl mx-auto bg-white shadow-md rounded-md p-8">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-2xl font-medium text-[#14275E]">Personal Details</h2>

                    <Link to="/dashboard" className="text-sm underline text-blue-600">Back to Dashboard</Link>
                </div>

                {locked && (
                    <p className="text-sm bg-green-50 border border-green-200 text-green-700 rounded-md p-3 mb-4">
                        Your application is locked. Contact the administrator for corrections.
                    </p>
                )}

                 <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <Field label="Full name (as in your certificates) *">
                        <input value={form.fullName} onChange={change("fullName")} required disabled={locked} className={inputClass} />
                    </Field>

                    <Field label="Date of birth *">
                        <input type="date" value={form.dateOfBirth} onChange={change("dateOfBirth")} required disabled={locked} className={inputClass} />
                    </Field>

                    <Field label="Father's name">
                        <input value={form.fatherName} onChange={change("fatherName")} disabled={locked} className={inputClass} />
                    </Field>

                    <Field label="Mother's name">
                        <input value={form.motherName} onChange={change("motherName")} disabled={locked} className={inputClass} />
                    </Field>

                    <Field label="Guardian's name">
                        <input value={form.guardianName} onChange={change("guardianName")} disabled={locked} className={inputClass} />
                    </Field>

                    <Field label="Gender *">
                        <select value={form.gender} onChange={change("gender")} required disabled={locked} className={inputClass}>
                            <option value="">Select gender</option>
                            <option value="M">Male</option>
                            <option value="F">Female</option>
                            <option value="T">Other</option>
                        </select>
                    </Field>

                    <Field label="Category *">
                        <select value={form.category} onChange={change("category")} required disabled={locked} className={inputClass}>
                            <option value="">Select category</option>
                            {categories.map((c) => (
                                <option key={c} value={c}>{CATEGORY_LABELS[c] || c}</option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Nationality">
                        <input value={form.nationality} onChange={change("nationality")} disabled={locked} className={inputClass} />
                    </Field>

                    <Field label="Mobile number *">
                        <input type="tel" value={form.mobile} onChange={change("mobile")} required maxLength={10} disabled={locked} className={inputClass} />
                    </Field>

                    <div className="md:col-span-2">
                        <Field label="Correspondence address">
                            <textarea rows={2} value={form.correspondenceAddress} onChange={change("correspondenceAddress")} disabled={locked} className={inputClass} />
                        </Field>
                    </div>

                    <div className="md:col-span-2">
                        <Field label="Permanent address">
                            <textarea rows={2} value={form.permanentAddress} onChange={change("permanentAddress")} disabled={locked} className={inputClass} />
                        </Field>
                    </div>

                    <h3 className="md:col-span-2 text-lg text-[#14275E]">Educational details</h3>
                    {[
                        ["diplomaInstitute", "Diploma institute"],
                        ["diplomaBoard", "Board or university"],
                        ["diplomaBranch", "Diploma branch"],
                        ["diplomaYear", "Year of passing"],
                        ["diplomaPercent", "Diploma percentage"],
                        ["lowerExam", "Immediately lower examination"],
                        ["lowerPercent", "Lower examination percentage"]
                    ].map(([key, label]) => {
                        const year = key === "diplomaYear";
                        const percent = key.endsWith("Percent");
                        return <Field key={key} label={label + " *"}>
                            <input required disabled={locked} value={form[key]} onChange={change(key)}
                                className={inputClass} type={year || percent ? "number" : "text"}
                                min={year ? 1000 : 0} max={year ? new Date().getFullYear() : 100}
                                step={percent ? "0.01" : "1"} maxLength={255}/>
                        </Field>
                    })}
                    {!locked && (
                        <div className="md:col-span-2">
                            <button type="submit" disabled={saving} className="bg-[#14275E] text-white px-10 py-2 rounded-md shadow-sm hover:bg-[#1c3478] disabled:opacity-60">
                                {saving ? "Saving..." : "Save details"}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    )
};

export default Profile;