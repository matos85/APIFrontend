import { Search, Plus, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  title: string;
  description: string;
  searchPlaceholder?: string;
  onAddClick?: () => void;
  addButtonText?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function Header({
  title,
  description,
  searchPlaceholder = "Search...",
  onAddClick,
  addButtonText = "Add New",
  searchValue = "",
  onSearchChange,
}: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-secondary-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-secondary-800">{title}</h2>
          <p className="text-sm text-secondary-500">{description}</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <Input
              type="text"
              placeholder={searchPlaceholder}
              className="w-64 pl-10 pr-4 py-2 border border-secondary-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-4 h-4" />
          </div>
          
          {/* Add New Button */}
          {onAddClick && (
            <Button
              onClick={onAddClick}
              className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>{addButtonText}</span>
            </Button>
          )}
          
          {/* More Actions */}
          <Button variant="ghost" size="sm" className="p-2 text-secondary-500 hover:text-secondary-700 hover:bg-secondary-100 rounded-lg">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
