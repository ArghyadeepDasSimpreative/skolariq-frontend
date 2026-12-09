import { FiPlusCircle } from "react-icons/fi";
import Button from "../../../components/Button";
import RootLayout from "../../../components/RootLayout";
import { useNavigate } from "react-router-dom";
import { fetchStreams } from "../../../api/streams/streamsApi";
import { useEffect, useState } from "react";
import Spinner from "../../../components/Spinner";
import TableAdmin from "../../../components/TableAdmin";
import ErrorComponent from "../../../components/ErrorComponent";

export default function StreamsListingPage() {
    const [pageLoading, setPageLoading] = useState(true);
    const [streamsList, setStreamsList] = useState([]);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    function handleNavigateToCreate() {
        navigate("/admin/streams/create");
    }

    async function fetchStreamsWithAPI() {
        try {
            const response = await fetchStreams();
            if (response.success) {
                setStreamsList(response.data || []);
            } else {
                throw new Error(response.message || "Failed to fetch streams");
            }
        } catch (err) {
            console.error(err);
            setError(err?.message || "Some error occurred while fetching streams.");
        } finally {
            setPageLoading(false);
        }
    }

    function handleEdit(stream) {
        navigate(`/admin/streams/${stream.id}`);
    }

    function handleDelete(stream) {
        // implement delete logic here
        console.log("Delete stream:", stream.id);
    }

    useEffect(() => {
        fetchStreamsWithAPI();
    }, []);

    const columns = [
        { label: "ID", key: "id" },
        { label: "Name", key: "name" },
        {
            label: "Created At",
            key: "createdAt",
            render: (row) => new Date(row.createdAt).toLocaleString()
        },
    ];

    return (
        <RootLayout title={"Streams"}>
            {pageLoading ? (
                <div className="flex items-center justify-center h-[20vh]">
                    <Spinner />
                </div>
            ) : (
                <>
                    {error ? (
                        <ErrorComponent message={error} />
                    ) : (
                        <div className="w-full mt-8">
                            <div className="w-full flex justify-between items-center mb-4">
                                <Button
                                    variant="secondary"
                                    onClick={handleNavigateToCreate}
                                    label={"Create Stream"}
                                    icon={<FiPlusCircle size={24} />}
                                />
                            </div>

                            <TableAdmin
                                columns={columns}
                                data={streamsList}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                viewShow={false}
                                editShow={true}
                                deleteShow={true}
                            />
                        </div>
                    )}
                </>
            )}
        </RootLayout>
    );
}
