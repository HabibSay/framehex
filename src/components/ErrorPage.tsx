import { Component, type ReactNode } from "react";
import PageTitle from "@/components/PageTitle";

/** Without it, React removes the whole page after an error and leaves an empty screen */
class ErrorPage extends Component<{ children: ReactNode }> {
  state = { hasError: false };

  static getDerivedStateFromError = () => ({ hasError: true });

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="flex min-h-screen flex-col items-start justify-center gap-4 px-4 desk:px-8">
        <PageTitle>Something went wrong</PageTitle>
        <p className="text-lg">Reload the page to continue. The colors in your palette are saved.</p>
        <button type="button" onClick={() => window.location.reload()} className="button bg-ink text-ground">
          Reload the page
        </button>
      </main>
    );
  }
}

export default ErrorPage;
