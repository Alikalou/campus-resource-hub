import { Link } from "react-router";
import { useState } from "react";
import campusIllustration from "../../assets/campus-Illustration.svg";
import { ArrowRight, BookOpenCheck, Building2, CalendarDays, Compass, Search } from "lucide-react";


import "./HomePage.css";
import NavBar from "../../components/NavBar";

export default function HomePage() {
    const [isAuthenticated, setIsAuthenticated] =
        useState(
            Boolean(localStorage.getItem("token"))
        );
    const storedUser = localStorage.getItem("user");

    const user =
        storedUser && storedUser !== "undefined"
            ? JSON.parse(storedUser)
            : null;

    const isAdmin = (isAuthenticated && user?.role === "admin")

    return (
        <>
            <main className="home-page">

                <section className="hero">
                    <div className="hero-copy">
                        <p className="page-label">Campus Resource Hub</p>
                        <h1> Book campus resources quickly and easily.</h1>
                        <p className="hero-description">Discover the spaces and equipment that help campus life happen. Find a fit, choose a time, send a request.</p>
                        <div className="hero-actions">
                            <Link className="primary-button hero-cta" to="/resources">Explore resources <ArrowRight size={17} /></Link>
                            {isAuthenticated && <Link className="hero-secondary" to="/bookings/mine">View my bookings</Link>}
                        </div>
                        <div className="hero-note"><span className="note-line" /> One place for your campus plans</div>
                    </div>
                    <div className="hero-art">
                        <img
                            src={campusIllustration}
                            alt="Illustration of univesity campus"
                        />
                    </div>
                </section>

                <section className="home-intro">
                    <div><p className="page-label">Start with a search</p><h2>The right place<br />changes the day.</h2></div>
                    <div className="intro-copy"><p>From a quiet room for focused work to the equipment your project needs, the campus directory keeps discovery simple.</p><Link to="/resources" className="text-link">Browse the directory <ArrowRight size={16} /></Link></div>
                </section>

                <section className="features">
                    <Link
                        to="/resources"
                        className="feature-card-link"
                    >
                        <article className="feature-card">
                            <h2>Browse Resources</h2>

                            <p>
                                View rooms and equipment available
                                across the campus.
                            </p>
                        </article>
                    </Link>

                    <Link
                        to={
                            isAuthenticated
                                ? "/bookings/mine"
                                : "/login"
                        }
                        className="feature-card-link"
                    >
                        <article className="feature-card">
                            <h2>Track Your Requests</h2>

                            <p>
                                View your bookings and follow their
                                approval status.
                            </p>
                        </article>
                    </Link>

                    {isAdmin && (
                        <Link
                            to="/admin"
                            className="feature-card-link"
                        >
                            <article className="feature-card">
                                <h2>Administration</h2>

                                <p>
                                    Review booking requests and manage
                                    campus resources.
                                </p>
                            </article>
                        </Link>
                    )}

                </section>

                {!isAuthenticated && (
                    <section className="account-section">
                        <h2>Ready to get started?</h2>

                        <p>
                            Sign in to manage your bookings or create
                            an account if you are new.
                        </p>

                        <div className="account-actions">
                            <Link to="/login">
                                Login
                            </Link>

                            <Link to="/register">
                                Register
                            </Link>
                        </div>
                    </section>
                )}
            </main>

        </>
    );
}