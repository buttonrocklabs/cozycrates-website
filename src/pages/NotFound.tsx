import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="bg-white px-4 py-20 text-center md:py-28">
      <h1 className="font-heading text-4xl font-bold">Page Not Found</h1>
      <p className="mt-4 text-gray-600">We could not find the page you were looking for.</p>
      <Link
        to="/"
        className="mt-8 inline-block rounded bg-cc-green px-8 py-3 font-heading text-lg font-bold text-cc-black transition-colors hover:bg-cc-green-dark"
      >
        Back to Home
      </Link>
    </section>
  );
}
