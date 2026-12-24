import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import NavBar from "./NavBar";
import Footer from "./Footer";
import pageMeta from "../pageMeta.json";

const titles: Record<string, string> = { "/": pageMeta.home, ...pageMeta.pages };

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/(.)\/+$/, "$1").toLowerCase();
    document.title = titles[path] ?? pageMeta.notFound;
  }, [pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <NavBar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
