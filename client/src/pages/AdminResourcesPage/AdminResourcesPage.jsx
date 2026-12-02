import { useEffect, useState } from "react";

import {
    createResource,
    updateResource,
    getResources,
} from "../../api/resourcesApi";

import "./AdminResourcesPage.css";

import NavBar from "../../components/NavBar";
import ResourceCreateForm from "../../components/ResourceCreateForm";
import ResourceCard from "../../components/ResourceCard";
import Pagination from "../../components/Pagination";
import ResourceFilter from "../../components/ResourceFilter"

export default function AdminResourcesPage() {
    const [resources, setResources] = useState([]);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [filters, setFilters] = useState({
        name: "",
        type: ""
    });

    const resourceTypes = [
        { label: "All", value: "" },
        { label: "Room", value: "room" },
        { label: "Equipment", value: "equipment" },
    ];

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadResources() {
            try {
                const response = await getResources({
                    page,
                    limit: 5,
                    ...filters
                });

                setResources(response.data);
                setPagination(response.pagination)
            } catch (error) {
                setError(error.message);
            } finally {
                setIsLoading(false);
            }
        }

        loadResources();
    }, [page, filters, resources]);

    function handleFilterChange(newFilters) {
        setFilters(newFilters);
        setPage(1);
    }

    function handleEdit(resource) {
        setEditingId(resource.id);
    }

    function cancelEdit() {
        setEditingId(null);
    }

    async function handleCreate(resourceData) {
        setError("");

        try {
            const newResource =
                await createResource(resourceData);

            setResources((currentResources) => [
                ...currentResources,
                newResource,
            ]);

            setShowCreateForm(false);
        } catch (error) {
            setError(error.message);
            throw error;
        }
    }

    async function handleUpdate(resourceId, resourceData) {
        setError("");

        try {
            const updatedResource =
                await updateResource(
                    resourceId,
                    resourceData
                );

            setResources((currentResources) =>
                currentResources.map((resource) =>
                    resource.id === resourceId
                        ? updatedResource
                        : resource
                )
            );

            setEditingId(null);
        } catch (error) {
            setError(error.message);
            throw error;
        }
    }

    if (isLoading) {
        return (
            <main className="page-container admin-resources-page">
                <p className="page-message">Loading resources...</p>
            </main>
        );
    }

    return (
        <>


            <main className="page-container admin-resources-page">
                <header className="admin-resources-header">
                    <h1 className="page-header">Admin Resources</h1>

                    <button
                        className="primary-button"
                        type="button"
                        onClick={() =>
                            setShowCreateForm(
                                (current) => !current
                            )
                        }
                    >
                        {showCreateForm
                            ? "Close Form"
                            : "Create Resource"}
                    </button>
                </header>

                {error && (
                    <p className="error-message" role="alert">{error}</p>
                )}

                {showCreateForm && (
                    <ResourceCreateForm
                        onCreate={handleCreate}
                    />
                )}

                <section className="filter-section">
                    <ResourceFilter
                        categories={resourceTypes}
                        onSearch={handleFilterChange}
                    />

                </section>

                <section className="content-section">
                    <h2>Resources</h2>

                    {resources.length === 0 ? (
                        <p className="empty-state">No resources found.</p>
                    ) : (
                        resources.map((resource) => (
                            <ResourceCard
                                key={resource.id}
                                resource={resource}
                                isEditing={
                                    editingId === resource.id
                                }
                                onEdit={handleEdit}
                                onCancelEdit={cancelEdit}
                                onUpdate={handleUpdate}
                            />
                        ))
                    )}
                </section>

                {pagination && (
                    <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.totalPages}
                        onPageChange={setPage}
                    />
                )}

            </main>
        </>
    );
}