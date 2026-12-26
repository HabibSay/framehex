import { Link } from "react-router";
import PageTitle from "@/components/PageTitle";

const NotFound = () => (
  <main className="flex min-h-screen flex-col items-start justify-center gap-4 px-4 desk:px-8">
    <PageTitle>Page not found</PageTitle>
    <p className="text-lg">There is nothing at this address. It may have been mistyped.</p>
    <Link to="/" className="button flex items-center bg-ink text-ground">
      Back to the color bank
    </Link>
  </main>
);

export default NotFound;
