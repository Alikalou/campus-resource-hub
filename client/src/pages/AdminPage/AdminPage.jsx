import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CalendarDays, ClipboardCheck, PackageOpen } from "lucide-react";

import { getAllBookings } from "../../api/bookingsApi";
import { getResources } from "../../api/resourcesApi";
import "./AdminPage.css";

const METRICS = [
    { key: "pending", label: "Pending booking requests", icon: ClipboardCheck },
    { key: "resources", label: "Campus resources", icon: PackageOpen },
    { key: "bookings", label: "Total booking records", icon: CalendarDays },
];

export default function AdminPage() {
    const [summary, setSummary] = useState(null);
    const [summaryError, setSummaryError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadSummary() {
            try {
                const pagination = { page: 1, limit: 1 };
                const [pending, resources, bookings] = await Promise.all([
                    getAllBookings({ ...pagination, status: "pending" }),
                    getResources(pagination),
                    getAllBookings(pagination),
                ]);
                const totals = {
                    pending: pending.pagination?.total,
                    resources: resources.pagination?.total,
                    bookings: bookings.pagination?.total,
                };

                if (!Object.values(totals).every(Number.isFinite)) {
                    throw new Error("Dashboard counts are unavailable.");
                }

                if (active) {
                    setSummary(totals);
                }
            } catch {
                if (active) {
                    setSummaryError("Could not load the campus overview.");
                }
            }
        }

        loadSummary();
        return () => {
            active = false;
        };
    }, []);

    return (
        <main className="admin-page">
            <header className="admin-header">
                <p className="page-label">Administration</p>
                <h1 className="page-header">Admin Dashboard</h1>
                <p>Manage campus resources and review booking requests.</p>
            </header>

            {summaryError && <p className="error-message" role="status">{summaryError}</p>}

            <section className="admin-summary" aria-label="Campus overview" aria-busy={!summary && !summaryError}>
                {METRICS.map(({ key, label, icon: Icon }) => (
                    <article key={key} className={key === "pending" ? "admin-metric admin-metric--pending" : "admin-metric"}>
                        <span className="admin-metric-icon">
                            <Icon size={20} aria-hidden="true" />
                        </span>
                        <h2>{label}</h2>
                        <p>{summary?.[key] ?? (summaryError ? "Unavailable" : "Loading…")}</p>
                    </article>
                ))}
            </section>

            <section className="admin-actions" aria-label="Administration tools">
                <Link to="/admin/bookings" className="admin-card">
                    <h2>Booking Requests</h2>
                    <p>Review pending bookings and approve or reject requests.</p>
                    <span>Manage bookings</span>
                </Link>

                <Link to="/admin/resources" className="admin-card">
                    <h2>Resources</h2>
                    <p>Create new campus resources and update existing ones.</p>
                    <span>Manage resources</span>
                </Link>
            </section>
        </main>
    );
}
