import ThemeToggle from "@/components/ThemeToggle";
import { frameworks } from "@/data/colors";

interface HeaderProps {
  familyCount: number;
  framework: string;
}

const Header = ({ familyCount, framework }: HeaderProps) => {
  const frameworkData = frameworks.find(({ id }) => id === framework);

  return (
    <>
      <div className="flex justify-end">
        <ThemeToggle />
      </div>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-50 mb-4">
          Web UI Framework Color Bank
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-6">
          Browse and copy beautiful colors for your next web project. Click a color
          to see its details, or its code to copy it.
        </p>
        {framework !== "all" && (
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="px-4 py-2 bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800">
              <span className="font-medium text-gray-900 dark:text-gray-50">{familyCount}</span>
              <span className="ml-1 text-gray-600 dark:text-gray-400">
                unique color {familyCount === 1 ? "category" : "categories"}
              </span>
            </span>
          </div>
        )}
        {frameworkData?.sourceUrl && (
          <a
            href={frameworkData.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
          >
            View {frameworkData.name} Color Documentation
          </a>
        )}
      </div>
    </>
  );
};

export default Header;
