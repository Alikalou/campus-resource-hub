import { Link } from "react-router";
import { useState } from "react";
import campusIllustration from "../../assets/campus-Illustration.svg";
import { ArrowRight, BookOpenCheck, Building2, CalendarDays, Compass, Search } from "lucide-react";


import "./HomePage.css";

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

                            {isAuthenticated &&
                                <Link className="hero-secondary" to="/bookings/mine">View my bookings</Link>
                            }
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


                <section className="home-paths">
                    {/* Discover resources */}
                    <Link
                        to="/resources"
                        className="path-card path-card--feature"
                    >
                        <div className="path-icon">
                            <Compass size={21} />
                        </div>

                        <p className="path-kicker">DISCOVER</p>

                        <h3>Explore what’s available</h3>

                        <p>
                            Search campus rooms and equipment by name or type,
                            then open the details that matter.
                        </p>

                        <span className="path-arrow">
                            <Search size={18} />
                            Find a resource
                            <ArrowRight size={16} />
                        </span>
                    </Link>

                    {/* My bookings */}
                    <Link
                        to={isAuthenticated ? "/bookings/mine" : "/login"}
                        className="path-card "
                    >
                        <div className="path-icon">
                            <CalendarDays size={21} />
                        </div>

                        <p className="path-kicker">PLAN</p>

                        <h3>Keep your requests together</h3>

                        <p>
                            Choose a time on a resource page and follow
                            your booking status in one place.
                        </p>

                        <span className="path-arrow">
                            <BookOpenCheck size={18} />
                            {isAuthenticated ? "My bookings" : "Sign in to book"}
                            <ArrowRight size={16} />
                        </span>
                    </Link>

                    {/* Admin dashboard */}
                    {isAdmin && (
                        <Link to="/admin" className="path-card">
                            <div className="path-icon">
                                <Building2 size={21} />
                            </div>

                            <p className="path-kicker">ADMINISTRATION</p>

                            <h3>Keep campus moving</h3>

                            <p>
                                Manage the resource directory and review
                                incoming booking requests.
                            </p>

                            <span className="path-arrow">
                                Open dashboard
                                <ArrowRight size={16} />
                            </span>
                        </Link>
                    )}
                </section>


                {!isAuthenticated &&
                    <section className="home-signin">
                        <div>
                            <p className="page-label">Ready when you are</p>
                            <h2>Make your next campus booking.</h2>
                            <p>Sign in to request a time and keep an eye on your bookings.</p>
                        </div>
                        <Link to="/login" className="secondary-button">Sign in <ArrowRight size={16} /></Link>
                    </section>}
            </main>

        </>
    );
}