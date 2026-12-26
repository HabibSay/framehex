
import { frameworks } from "@/data/colors";

interface HeaderProps {
  uniqueShadeCategories: number;
  selectedFramework: string;
}

const Header = ({ uniqueShadeCategories, selectedFramework }: HeaderProps) => {
  const selectedFrameworkData = frameworks.find(f => f.id === selectedFramework);

  return (
    <div className="text-center mb-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Web UI Framework Color Bank
      </h1>
      <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
        Browse and copy beautiful colors for your next web project. Click a color
        to see its details, or its HEX code to copy it.
      </p>
      {selectedFramework !== "all" && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
            <span className="font-medium text-gray-900">
              {uniqueShadeCategories}
            </span>
            <span className="ml-1 text-gray-600">
              unique color {uniqueShadeCategories === 1 ? 'category' : 'categories'}
            </span>
          </span>
        </div>
      )}
      {selectedFrameworkData?.sourceUrl && (
        <a
          href={selectedFrameworkData.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-blue-600 hover:text-blue-800 underline"
        >
          View {selectedFrameworkData.name} Color Documentation
        </a>
      )}
    </div>
  );
};

export default Header;
