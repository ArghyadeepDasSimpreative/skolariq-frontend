import { FiPlusCircle } from "react-icons/fi";
import Button from "../../../components/Button";
import RootLayout from "../../../components/RootLayout";
import { useNavigate } from "react-router-dom";
import { getAllCodingLanguages } from "../../../api/languages/languagesApi";
import { useEffect, useState } from "react";
import Spinner from "../../../components/Spinner";
import TableAdmin from "../../../components/TableAdmin";
import ErrorComponent from "../../../components/ErrorComponent";

export default function AllCodingLanguages() {
    const [pageLoading, setPageLoading] = useState(true);
    const [languagesList, setLanguagesList] = useState([]);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    function handleNavigateToCreate() {
        navigate("/admin/languages/create");
    }

    async function fetchLanguagesWithAPI() {
        try {
            const response = await getAllCodingLanguages();
            if (response.success) {
                setLanguagesList(response.data.rows || []);
            } else {
                throw new Error(response.message || "Failed to fetch languages");
            }
        } catch (err) {
            console.error(err);
            setError(err?.message || "Some error occured while fetching coding languages.")
        } finally {
            setPageLoading(false);
        }
    }

    function handleEdit(language) {
        navigate(`/admin/languages/${language.id}`);
    }

    function handleDelete(language) {
        // implement delete logic here
        console.log("Delete language:", language.id);
    }

    useEffect(() => {
        fetchLanguagesWithAPI();
    }, []);

    const columns = [
        { label: "ID", key: "id" },
        { label: "Language", key: "language" },
        { label: "Code", key: "language_code" },
        {
            label: "Template",
            key: "template",
            render: (row) =>
                <pre className="whitespace-pre-wrap max-w-xs overflow-hidden text-ellipsis">{row.template.slice(0, 60)}...</pre>
        },
        {
            label: "Created At",
            key: "createdAt",
            render: (row) => new Date(row.createdAt).toLocaleString()
        },
    ];

    return (
        <RootLayout title={"Coding Languages Templates"}>
            {
                pageLoading ? (
                    <div className="flex items-center justify-center h-[20vh]">
                        <Spinner />
                    </div>
                ) :
                    <>
                        {
                            error ? <ErrorComponent message={error} />
                                :

                                <div className="w-full mt-8 ">
                                    <div className="w-full flex justify-between items-center mb-4">
                                        <Button
                                            variant="secondary"
                                            onClick={handleNavigateToCreate}
                                            label={"Create Coding Language"}
                                            icon={<FiPlusCircle size={24} />}
                                        />
                                    </div>

                                    <TableAdmin
                                        columns={columns}
                                        data={languagesList}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        viewShow={false}
                                        editShow={true}
                                        deleteShow={true}
                                    />
                                </div>

                        }
                    </>

            }
        </RootLayout>
    );
}
