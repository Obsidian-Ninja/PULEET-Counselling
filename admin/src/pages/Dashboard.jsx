import { useEffect, useState } from "react";
import api, { errorMessage } from "../api.js";
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Card = ({ label, value, to }) => (
    <Link to={to} className="bg-white rounded-md shadow-sm p-5 hover:shadow-md transition-shadow">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-[#14275E] mt-1">{value}</p>
    </Link>
);

const Dashboard = () => {

    const [stats, setStats] = useState(null);

    const statusText = {
        "not run": "Not run",
        run: "Run (not published)",
        published: "Published",
    };

    useEffect(() => {
        const load = async () => {
            try {
                const [candidates, branches, status] = await Promise.all([
                    api.get("/admin/candidates"),
                    api.get("/branches"),
                    api.get("/counselling/status"),
                ]);

                const list = candidates.data;

                setStats({
                    total: list.length,
                    verified: list.filter(c => c.verified).length,
                    withRank: list.filter(c => c.examRank != null).length,
                    branches: branches.data.length,
                    status: status.data.status,
                });

            } catch (error) {
                toast.error(errorMessage(error));
            }
        };

        load();
    }, []);

    if(!stats){
        return <p>Loading ...</p>;
    };

    const cards = [
        { label: "Registered candidates", value: stats.total, to: "/candidates" },
        { label: "Verified candidates", value: stats.verified, to: "/candidates" },
        { label: "Candidates with rank", value: stats.withRank, to: "/candidates" },
        { label: "Branches", value: stats.branches, to: "/branches" },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-[#14275E]">Dashboard</h1>

            <div className="grid grid-cols-4 gap-4">
                {cards.map(card => (
                    <Card key={card.label} {...card} />
                ))}
            </div>

            <div className="bg-white rounded-md shadow-sm p-5">
                <p className="text-sm text-gray-500">Counselling status</p>
                <p className="text-2xl font-bold text-[#14275E] mt-1">{statusText[stats.status] || stats.status}</p>

                <Link to="/counselling" className="inline-block mt-3 text-blue-500 underline">Go to counselling</Link>
            </div>
        </div>
    );
};

export default Dashboard;
