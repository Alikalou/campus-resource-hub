import { Outlet } from "react-router";
import NavBar from "../NavBar";
import Footer from "../Footer";


import "./Layout.css";

export default function Layout() {
    return (
        <div className="app-layout">

            <NavBar />

            <div className="app-content">
                <Outlet />
            </div>
            <Footer />

        </div>
    );
}