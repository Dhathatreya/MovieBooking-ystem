import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useShows } from '../context/ShowsContext';
import { CreateShowForm } from '../components/CreateShowForm';
import { Card } from '../components/ui/Card';
import { ConfirmationModal } from '../components/ui/ConfirmationModal';

import { deleteShow } from '../api/shows';

export const AdminDashboard: React.FC = () => {
    const { shows, isLoading, error, refreshShows } = useShows();
    const navigate = useNavigate();

    const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
    const [showToDelete, setShowToDelete] = React.useState<number | null>(null);
    const [isDeleting, setIsDeleting] = React.useState(false);

    const onDeleteClick = (id: number) => {
        setShowToDelete(id);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!showToDelete) return;

        setIsDeleting(true);
        console.log(`[AdminDashboard] Deleting show ID: ${showToDelete}`);

        try {
            await deleteShow(showToDelete);
            console.log(`[AdminDashboard] Delete successful for ID: ${showToDelete}`);
            await refreshShows();
            setDeleteModalOpen(false);
            setShowToDelete(null);
        } catch (err: any) {
            console.error("Failed to delete show:", err);
            const errorMessage = err.response?.data?.message || err.message || "Unknown error";
            alert(`Failed to delete show: ${errorMessage}`);
        } finally {
            setIsDeleting(false);
        }
    };

    // Simple stats
    const totalShows = shows.length;
    const totalSeats = shows.reduce((acc, show) => acc + show.totalSeats, 0);

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-white mb-8">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <CreateShowForm />

                    <div className="mt-8 grid grid-cols-2 gap-4">
                        <Card>
                            <div className="text-sm text-slate-400">Total Shows</div>
                            <div className="text-2xl font-bold text-white">{totalShows}</div>
                        </Card>
                        <Card>
                            <div className="text-sm text-slate-400">Total Capacity</div>
                            <div className="text-2xl font-bold text-white">{totalSeats}</div>
                        </Card>
                    </div>
                </div>

                <div className="md:col-span-2">
                    <Card className="h-full">
                        <h2 className="text-xl font-bold text-white mb-4">Existing Shows</h2>
                        {isLoading ? (
                            <div className="text-slate-400">Loading shows...</div>
                        ) : error ? (
                            <div className="text-red-500">{error}</div>
                        ) : shows.length === 0 ? (
                            <div className="text-slate-400">No shows created yet.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-slate-400">
                                    <thead className="text-xs uppercase bg-slate-700/50 text-slate-300">
                                        <tr>
                                            <th className="px-4 py-3">ID</th>
                                            <th className="px-4 py-3">Name</th>
                                            <th className="px-4 py-3">Start Time</th>
                                            <th className="px-4 py-3">Seats</th>
                                            <th className="px-4 py-3">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shows.map((show) => (
                                            <tr key={show.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                                                <td className="px-4 py-3 font-mono">{show.id}</td>
                                                <td className="px-4 py-3 font-medium text-white">{show.name}</td>
                                                <td className="px-4 py-3">{new Date(show.startTime).toLocaleString()}</td>
                                                <td className="px-4 py-3">{show.totalSeats}</td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        onClick={() => navigate(`/booking/${show.id}`)}
                                                        className="text-indigo-400 hover:text-indigo-300 cursor-pointer mr-4"
                                                    >
                                                        View
                                                    </span>
                                                    <span
                                                        onClick={() => onDeleteClick(show.id)}
                                                        className="text-red-400 hover:text-red-300 cursor-pointer"
                                                    >
                                                        Delete
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                </div>
            </div>

            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Show"
                message="Are you sure you want to delete this show? This action cannot be undone and will cancel all existing bookings for this show."
                confirmText="Delete Show"
                isLoading={isDeleting}
            />
        </div>
    );
};
