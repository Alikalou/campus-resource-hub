import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

import "../styles/Footer.css";

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="site-footer-content">
                <span>Campus Resource Hub</span>

                <span>Spaces and tools for campus life</span>

                <Link to="/resources">
                    Explore directory
                    <ArrowRight size={14} />
                </Link>
            </div>
        </footer>
    );
}