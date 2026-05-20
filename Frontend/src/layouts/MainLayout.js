import { useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import Footer from "../components/common/Footer";
import Navbar from "../components/common/Navbar";

export default function MainLayout() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <Navbar search={search} setSearch={setSearch} />
      <main id="main-content" className="page-shell">
        <Outlet context={{ search, setSearch }} />
      </main>
      <Footer />
    </>
  );
}
