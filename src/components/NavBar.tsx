import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "@/assets/images/logo.svg";

const aboutLinks = [
  { to: "/about-lily", label: "About Lily, Founder" },
  { to: "/our-team", label: "Our Team" },
  { to: "/our-crates", label: "Our Crates" },
  { to: "/our-mission", label: "Our Mission" },
];

export default function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const location = useLocation();
  const aboutRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location.pathname === path;
  const isAboutActive = aboutLinks.some((l) => isActive(l.to));

  // Close the desktop dropdown on outside click or Escape (keyboard + touch friendly)
  useEffect(() => {
    if (!aboutOpen) return;
    function onClick(e: MouseEvent) {
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) {
        setAboutOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAboutOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [aboutOpen]);

  // Lock body scroll + close on Escape while the mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const linkClass = (path: string) =>
    `px-3 py-2 text-sm font-medium transition-colors ${
      isActive(path) ? "text-cc-green" : "text-gray-300 hover:text-white"
    }`;

  return (
    <header className="bg-cc-black sticky top-0 z-50">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3" aria-label="Cozy Crates home">
          <img
            src={logo}
            alt=""
            width={60}
            height={48}
            className="h-11 w-auto rounded-md bg-white p-0.5"
          />
          <span className="font-heading text-xl font-bold tracking-wide text-white">
            Cozy Crates
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          <Link to="/" className={linkClass("/")}>
            Home
          </Link>

          {/* About Us dropdown (click to toggle; closes on outside-click / Escape) */}
          <div className="relative" ref={aboutRef}>
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={aboutOpen}
              onClick={() => setAboutOpen((o) => !o)}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${
                isAboutActive ? "text-cc-green" : "text-gray-300 hover:text-white"
              }`}
            >
              About Us
              <svg
                className={`h-4 w-4 transition-transform ${aboutOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {aboutOpen && (
              <div className="absolute left-0 top-full w-52 overflow-hidden rounded-b-md bg-cc-dark shadow-lg">
                {aboutLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setAboutOpen(false)}
                    className={`block px-4 py-2.5 text-sm transition-colors ${
                      isActive(link.to)
                        ? "text-cc-green"
                        : "text-gray-300 hover:bg-cc-gray-dark hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/our-response" className={linkClass("/our-response")}>
            Our Response
          </Link>
          <Link to="/media" className={linkClass("/media")}>
            Media
          </Link>
          <Link
            to="/how-to-help"
            className="ml-2 rounded bg-cc-green px-4 py-2 text-sm font-bold text-cc-black transition-colors hover:bg-cc-green-dark"
          >
            HOW TO HELP
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="p-1 text-white md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          aria-expanded={mobileOpen}
        >
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </nav>

      {/* Mobile menu: dimmed backdrop + slide-in panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-y-auto bg-cc-black shadow-xl">
            <div className="flex items-center justify-between border-b border-cc-gray-dark px-6 py-4">
              <span className="font-heading text-lg font-bold tracking-wide text-white">
                Cozy Crates
              </span>
              <button
                type="button"
                className="p-1 text-white"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className="flex flex-1 flex-col py-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className={`px-6 py-3 text-base font-medium ${
                  isActive("/") ? "text-cc-green" : "text-gray-200"
                }`}
              >
                Home
              </Link>

              <div className="px-6 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                About Us
              </div>
              {aboutLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-8 py-3 text-base ${
                    isActive(link.to) ? "text-cc-green" : "text-gray-300"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <Link
                to="/our-response"
                onClick={() => setMobileOpen(false)}
                className={`mt-1 px-6 py-3 text-base font-medium ${
                  isActive("/our-response") ? "text-cc-green" : "text-gray-200"
                }`}
              >
                Our Response
              </Link>
              <Link
                to="/media"
                onClick={() => setMobileOpen(false)}
                className={`px-6 py-3 text-base font-medium ${
                  isActive("/media") ? "text-cc-green" : "text-gray-200"
                }`}
              >
                Media
              </Link>
            </nav>

            <div className="border-t border-cc-gray-dark p-4">
              <Link
                to="/how-to-help"
                onClick={() => setMobileOpen(false)}
                className="block rounded bg-cc-green px-4 py-3 text-center text-base font-bold text-cc-black"
              >
                HOW TO HELP
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
