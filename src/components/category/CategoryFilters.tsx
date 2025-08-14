import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useProductCategories } from '@/hooks/useProductCategories';

interface CategoryFiltersProps {
  className?: string;
  categoryType?: 'service' | 'product';
  selectedCategoryId?: string;
  onFiltersChange?: (filters: {
    categories: string[];
    subcategories: string[];
    actualServices: string[];
    priceRange: number[];
    duration: string;
  }) => void;
}

export const CategoryFilters = ({ 
  className, 
  categoryType = 'service', 
  selectedCategoryId,
  onFiltersChange 
}: CategoryFiltersProps) => {
  const { categories: serviceCategories } = useServiceCategories();
  const { categories: productCategories } = useProductCategories();
  
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [selectedActualServices, setSelectedActualServices] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [selectedDuration, setSelectedDuration] = useState<string>('');

  const categories = categoryType === 'service' ? serviceCategories : productCategories;
  
  // Get filtered categories based on selected category ID
  const availableCategories = selectedCategoryId 
    ? categories.filter(cat => cat.id === selectedCategoryId || cat.parent_id === selectedCategoryId)
    : categories.filter(cat => cat.level === 1);
    
  const availableSubcategories = selectedCategories.length > 0
    ? categories.filter(cat => cat.level === 2 && selectedCategories.includes(cat.parent_id || ''))
    : categories.filter(cat => cat.level === 2);
    
  const availableActualServices = selectedSubcategories.length > 0
    ? categories.filter(cat => cat.level === 3 && selectedSubcategories.includes(cat.parent_id || ''))
    : categories.filter(cat => cat.level === 3);

  const durationOptions = [
    { value: 'under-30', label: 'Under 30 minutes' },
    { value: '30-60', label: '30 - 60 minutes' },
    { value: '60-120', label: '1 - 2 hours' },
    { value: 'over-120', label: 'Over 2 hours' },
  ];

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newSelected = checked 
      ? [...selectedCategories, categoryId]
      : selectedCategories.filter(s => s !== categoryId);
    setSelectedCategories(newSelected);
  };

  const handleSubcategoryChange = (subcategoryId: string, checked: boolean) => {
    const newSelected = checked 
      ? [...selectedSubcategories, subcategoryId]
      : selectedSubcategories.filter(s => s !== subcategoryId);
    setSelectedSubcategories(newSelected);
  };

  const handleActualServiceChange = (serviceId: string, checked: boolean) => {
    const newSelected = checked 
      ? [...selectedActualServices, serviceId]
      : selectedActualServices.filter(s => s !== serviceId);
    setSelectedActualServices(newSelected);
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setSelectedActualServices([]);
    setPriceRange([0, 500]);
    setSelectedDuration('');
  };

  // Notify parent component of filter changes
  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange({
        categories: selectedCategories,
        subcategories: selectedSubcategories,
        actualServices: selectedActualServices,
        priceRange,
        duration: selectedDuration
      });
    }
  }, [selectedCategories, selectedSubcategories, selectedActualServices, priceRange, selectedDuration, onFiltersChange]);

  const hasActiveFilters = selectedCategories.length > 0 || selectedSubcategories.length > 0 || selectedActualServices.length > 0 || priceRange[0] > 0 || priceRange[1] < 500 || selectedDuration;

  return (
    <div className={className}>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Filters</CardTitle>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Active Filters */}
          {hasActiveFilters && (
            <div>
              <h4 className="text-sm font-medium mb-2">Active Filters</h4>
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((categoryId) => {
                  const category = categories.find(c => c.id === categoryId);
                  return (
                    <Badge
                      key={categoryId}
                      variant="secondary"
                      className="flex items-center gap-1 pr-1"
                    >
                      {category?.name}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0.5 hover:bg-transparent"
                        onClick={() => handleCategoryChange(categoryId, false)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  );
                })}
                {selectedSubcategories.map((subcategoryId) => {
                  const subcategory = categories.find(c => c.id === subcategoryId);
                  return (
                    <Badge
                      key={subcategoryId}
                      variant="secondary"
                      className="flex items-center gap-1 pr-1"
                    >
                      {subcategory?.name}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0.5 hover:bg-transparent"
                        onClick={() => handleSubcategoryChange(subcategoryId, false)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  );
                })}
                {selectedActualServices.map((serviceId) => {
                  const service = categories.find(c => c.id === serviceId);
                  return (
                    <Badge
                      key={serviceId}
                      variant="secondary"
                      className="flex items-center gap-1 pr-1"
                    >
                      {service?.name}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0.5 hover:bg-transparent"
                        onClick={() => handleActualServiceChange(serviceId, false)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  );
                })}
                {selectedDuration && (
                  <Badge variant="secondary" className="flex items-center gap-1 pr-1">
                    {durationOptions.find(d => d.value === selectedDuration)?.label}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0.5 hover:bg-transparent"
                      onClick={() => setSelectedDuration('')}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Categories */}
          {!selectedCategoryId && (
            <div>
              <h4 className="text-sm font-medium mb-3">Categories</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {availableCategories.map((category) => (
                  <div key={category.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={category.id}
                      checked={selectedCategories.includes(category.id)}
                      onCheckedChange={(checked) => 
                        handleCategoryChange(category.id, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={category.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {category.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subcategories */}
          <div>
            <h4 className="text-sm font-medium mb-3">Subcategories</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {availableSubcategories.map((subcategory) => (
                <div key={subcategory.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={subcategory.id}
                    checked={selectedSubcategories.includes(subcategory.id)}
                    onCheckedChange={(checked) => 
                      handleSubcategoryChange(subcategory.id, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={subcategory.id}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {subcategory.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Actual Services (Level 3) */}
          {categoryType === 'service' && availableActualServices.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3">Actual Services</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {availableActualServices.map((service) => (
                  <div key={service.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={service.id}
                      checked={selectedActualServices.includes(service.id)}
                      onCheckedChange={(checked) => 
                        handleActualServiceChange(service.id, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={service.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {service.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price Range */}
          <div>
            <h4 className="text-sm font-medium mb-3">Price Range</h4>
            <div className="px-3">
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                max={500}
                min={0}
                step={10}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}+</span>
              </div>
            </div>
          </div>

          {/* Duration */}
          <div>
            <h4 className="text-sm font-medium mb-3">Duration</h4>
            <Select value={selectedDuration} onValueChange={setSelectedDuration}>
              <SelectTrigger>
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {durationOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};