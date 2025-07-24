import { AdvancedSearch } from '@/components/search/AdvancedSearch';

export default function Search() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Advanced Search</h1>
          <p className="text-muted-foreground">
            Discover products and services with powerful search and filtering
          </p>
        </div>
        
        <AdvancedSearch />
      </div>
    </div>
  );
};