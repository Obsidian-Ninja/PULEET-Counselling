import { useEffect, useState } from "react";
import api, { errorMessage } from "../api.js";
import toast from 'react-hot-toast';

const SeatMatrix = () => {

    const [branches, setBranches] = useState([]);
    const [categories, setCategories] = useState([]);
    const [branchId, setBranchId] = useState("");
    const [seats, setSeats] = useState({});
    const [ready, setReady] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [branches, categories] = await Promise.all([
                    api.get("/branches"),
                    api.get("/seats/categories"),
                ]);

                setBranches(branches.data);
                setCategories(categories.data);

            } catch (error) {
                toast.error(errorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    useEffect(() => {
        if(!branchId) {
            setSeats({});
            return;
        }

        let active = true;
        setReady(false);
        setSeats({});
        const loadSeats = async () => {
            try {

                const { data } = await api.get(`/seats/branch/${branchId}`);

                const values = {};

                data.forEach(row => {
                    values[row.category] = String(row.seats)
                });

                if (!active) return;

                setSeats(values);
                setReady(true);
                
            } catch (error) {
                toast.error(errorMessage(error));
            }
        };

        loadSeats();
        return () => {
            active = false;
        };
    }, [branchId]);

    const total = categories.reduce(
        (sum, cat) => sum + (Number(seats[cat]) || 0), 0
    );

    const save = async () => {
        const body = Object.fromEntries(
            categories.map(cat => [cat, Number(seats[cat]) || 0])
        );

        try {
            await api.put(`/seats/branch/${branchId}`, { seats: body });
            toast.success("Seats saved");
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    if(loading) {
        return <p>Loading ...</p>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-[#14275E]">Seat Matrix</h1>

            <div className="bg-white rounded-md shadow-sm p-5 space-y-4">
                <div>
                    <label className="block text-sm text-gray-500 mb-1">Select Branch</label>

                    <select value={branchId} onChange={e => { setReady(false); setBranchId(e.target.value); }} id="" className="border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E] w-full max-w-xl">
                        <option value=""> -- choose a branch -- </option>

                        {branches.map(b => (
                            <option key={b.id} value={b.id}>
                                {b.institute} - {b.name}
                            </option>
                        ))}
                    </select>

                    {branches.length === 0 && (
                        <p className="text-sm text-red-500 mt-2">
                            Add branches first
                        </p>
                    )}
                </div>

                {branchId && ready && (
                    <>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {categories.map(cat => (
                             <div key={cat}>
                                    <label className="block text-sm font-medium text-[#14275E] mb-1">
                                        {cat}
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        max="500"
                                        value={seats[cat] ?? ""}
                                        placeholder="0"
                                        onChange={e =>
                                            setSeats({
                                                ...seats,
                                                [cat]: e.target.value,
                                            })
                                        }
                                        className="w-full border border-gray-300 px-3 py-2 rounded-md outline-none focus:border-[#14275E]"
                                    />
                                </div>
                        ))}
                    </div>
                    
                    <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                        <p className="font-medium">
                            Total seats: {" "}

                            <span className="text-xl text-[#14275E]">
                                {total}
                            </span>
                        </p>

                        <button className="text-white px-6 py-2 rounded-md bg-[#14275E] hover:bg-[#1c3478]"
                        onClick={save}
                        >
                            Save seats
                        </button>
                    </div>
                    </>
                )}
            </div>
        </div>
    )
};

export default SeatMatrix;
