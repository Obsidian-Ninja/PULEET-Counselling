import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../api.js";

const Row = ({label, value}) => (
    <div className="flex justify-between border-b border-gray-100 py-2 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium text-right">{value ?? "-"}</span>
    </div>
);

const Dashboard = () => {

    const [profile, setProfile] = useState(null);
    const [preferences, setPreferences] = useState([]);
    const [counsellingStatus, setCounsellingStatus] = useState("not run");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        
        const load = async () => {
            try {
                const [me, status] = await Promise.all([
                    api("/candidate/profile"),
                    api("/counselling/status"),
                ]);

                setProfile(me);
                setCounsellingStatus(status.latest ? "published" : status.status);

                if (me) {
                    setPreferences(await api("/preferences"));
                }
            } catch (error) {
                toast.error(error.message);
            } finally {
                setLoading(false);
            }
        };
        
        load();
    }, []);

    if(loading) {
        return <p className="p-10">Loading ... </p>
    };

    const profileDone = Boolean(profile);

    let applicationStatus = "Not started";
    if (profileDone)
        applicationStatus = profile.verified ? "Verified" : profile.submitted ? "Submitted - awaiting verification" : "Draft - submit documents";

    let preferenceStatus = "Not started";
    if (preferences.length > 0) {
        preferenceStatus = preferences.every((p) => p.locked)
            ? `Submitted and locked (${preferences.length} choices)`
            : `Draft saved (${preferences.length} choices)`;
    }

    const resultStatus = counsellingStatus === "published"
        ? "Result published"
        : "Result not published yet";

    return (
        <div className="bg-[#f1efef] py-10 px-10">
            <div className="max-w-4xl mx-auto space-y-5">

                <div className="bg-white shadow-md rounded-md p-6">
                    <h2 className="text-2xl font-medium text-[#14275E]">
                        {profileDone ? `Welcome, ${profile.fullName}` : "Welcome"}
                    </h2>

                    {!profileDone && (
                        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-md p-4 text-sm">
                            You have not filled your personal details yet. {" "}
                            <Link to="/profile" className="underline text-blue-600">Complete your profile</Link>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-white shadow-md rounded-md p-6">
                        <h3 className="text-lg font-medium text-[#14275E] mb-2">Application</h3>
                        <Row label="Application number" value={profile?.applicationNo} />
                        <Row label="Candidate name" value={profile?.fullName} />
                        <Row label="Category" value={profile?.category} />
                        <Row label="Application status" value={applicationStatus} />
                        {profileDone && <div className="my-3">
                            <Link className="text-blue-700 underline" to="/documents">Documents and submission</Link>
                            {(profile.submitted || profile.verified) && <> · <Link className="underline" to="/profile">View application</Link></>}
                        </div>}
                        {profileDone && !profile.verified && !profile.submitted && (
                            <Link to="/profile" className="inline-block mt-3 text-sm underline text-blue-600">Edit my details</Link>
                        )}
                    </div>

                    <div className="bg-white shadow-md rounded-md p-6">
                        <h3 className="text-lg font-medium text-[#14275E] mb-2">PULEET result</h3>
                        <Row label="Roll number" value={profile?.puleetRollNo || "Not available yet"} />
                        <Row label="Marks" value={profile?.examMarks ?? "Not available yet"} />
                        <Row label="Rank" value={profile?.examRank ?? "Not available yet"} />
                        <p className="text-xs text-gray-500 mt-3">These are entered by the university after verification.</p>
                    </div>

                    <div className="bg-white shadow-md rounded-md p-6">
                        <h3 className="text-lg font-medium text-[#14275E] mb-2">Counselling</h3>
                        <Row label="Branch preferences" value={preferenceStatus} />
                        <Row label="Seat allotment" value={resultStatus} />
                        {profileDone && <div className="flex flex-wrap gap-3 mt-4">
                            <Link className="bg-[#14275E] text-white text-sm px-4 py-2 rounded" to="/preferences">
                                {preferences.some(p => p.locked) ? "View preferences" : "Fill preferences"}
                            </Link>
                            {counsellingStatus === "published" && <Link className="bg-green-700 text-white text-sm px-4 py-2 rounded" to="/result">View result</Link>}
                        </div>}
                    </div>
                </div>
            </div>
        </div>
    )
};

export default Dashboard;