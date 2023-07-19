import { useEffect, useState } from "react";
import api, { errorMessage } from "../api.js";
import toast from "react-hot-toast";

const Branches = () => {

    const [branches, setBranches] = useState([]);
    const [institute, setInstitute] = useState("");
    const [name, setName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const { data } = await api.get("/branches");
            setBranches(data);
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const reset = () => {
        setInstitute("");
        setName("");
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if(editingId){
                const branch = branches.find(b => b.id === editingId);

                await api.put(`/branches/${editingId}`, {
                    institute,
                    name,
                    seats: branch.seats,
                });

                toast.success("Branch updated! 🎉");
            } else {
                await api.post("/branches", {institute, name});
                toast.success("Branch added! 🎉");
            }

            reset();
            await load();

        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    const startEdit = (branch) => {
        setEditingId(branch.id);
        setInstitute(branch.institute);
        setName(branch.name);

        window.scrollTo({top: 0, behavior: "smooth"});
    };

    const deleteBranch = async (branch) => {
        
        const message = `Delete ${branch.name} at ${branch.institute}?`;

        if(!window.confirm(message)) return;
        
        try {
            await api.delete(`/branches/${branch.id}`);

            toast.success("Branch deleted! 🎉");

            if(editingId === branch.id){
                
                reset();

            }

            await load();

        } catch (error) {
            toast.error(errorMessage(error));
        }
    };

    if(loading) {
        return <p>Loading ...</p>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold text-[#14275E]">Branches</h1>
            
            <form onSubmit={handleSubmit} className="bg-white rounded-md shadow-sm p-5 space-y-3">
                <p className="font-medium text-[#14275E]">
                    {editingId ? "Edit branch" : "Add a new branch"}
                </p>

                <div className="flex gap-3">
                    <input
                        type="text"
                        placeholder="Institute (e.g. UIET Chandigarh)"
                        value={institute}
                        onChange={e => setInstitute(e.target.value)}
                        required
                        className="flex-1 border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E]"
                    />

                    <input
                        type="text"
                        placeholder="Branch (e.g. B.E. (CSE))"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        className="flex-1 border border-gray-300 px-4 py-2 rounded-md outline-none focus:border-[#14275E]"
                    />

                    <button
                        type="submit"
                        className="bg-[#14275E] text-white px-6 py-2 rounded-md hover:bg-[#1c3478]"
                    >
                        {editingId ? "Update" : "Add"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={reset}
                            className="border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="bg-white rounded-md shadow-sm overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-100">
                        <tr>
                            {["ID", "Institute", "Branch", "Actions"].map(item => (
                                <th key={item} className="px-4 py-3">
                                    {item}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    
                    <tbody>
                        {branches.map(branch => (
                            <tr key={branch.id} className="border-t border-gray-200">
                                <td className="px-4 py-3">{branch.id}</td>
                                <td className="px-4 py-3">{branch.institute}</td>
                                <td className="px-4 py-3">{branch.name}</td>

                                <td className="px-4 py-3 space-x-2">
                                    <button
                                        onClick={() => startEdit(branch)}
                                        className="border border-[#14275E] text-[#14275E] px-3 py-1 rounded-md hover:bg-gray-100"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteBranch(branch)}
                                        className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {branches.length === 0 && (
                            <tr>
                                <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                                    No branches yet. Add one above.
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>
            </div>
        </div>
    )
};

export default Branches;
