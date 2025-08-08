import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface CategoryFiltersProps {
  className?: string;
}

export const CategoryFilters = ({ className }: CategoryFiltersProps) => {
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [selectedDuration, setSelectedDuration] = useState<string>('');

  // Sample subcategories for demonstration
  const subcategories = [
    'Hair Styling',
    'Hair Coloring',
    'Manicure & Pedicure',
    'Facial Treatments',
    'Makeup Application',
    'Eyebrow & Lashes',
    'Massage Therapy',
    'Skin Care',
  ];

  const durationOptions = [
    { value: 'under-30', label: 'Under 30 minutes' },
    { value: '30-60', label: '30 - 60 minutes' },
    { value: '60-120', label: '1 - 2 hours' },
    { value: 'over-120', label: 'Over 2 hours' },
  ];

  const handleSubcategoryChange = (subcategory: string, checked: boolean) => {
    if (checked) {
      setSelectedSubcategories([...selectedSubcategories, subcategory]);
    } else {
      setSelectedSubcategories(selectedSubcategories.filter(s => s !== subcategory));
    }
  };

  const removeSubcategory = (subcategory: string) => {
    setSelectedSubcategories(selectedSubcategories.filter(s => s !== subcategory));
  };

  const clearAllFilters = () => {
    setSelectedSubcategories([]);
    setPriceRange([0, 500]);
    setSelectedDuration('');
  };

  const hasActiveFilters = selectedSubcategories.length > 0 || priceRange[0] > 0 || priceRange[1] < 500 || selectedDuration;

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
          {(selectedSubcategories.length > 0 || selectedDuration) && (
            <div>
              <h4 className="text-sm font-medium mb-2">Active Filters</h4>
              <div className="flex flex-wrap gap-2">
                {selectedSubcategories.map((subcategory) => (
                  <Badge
                    key={subcategory}
                    variant="secondary"
                    className="flex items-center gap-1 pr-1"
                  >
                    {subcategory}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0.5 hover:bg-transparent"
                      onClick={() => removeSubcategory(subcategory)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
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

          {/* Subcategories */}
          <div>
            <h4 className="text-sm font-medium mb-3">Service Type</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {subcategories.map((subcategory) => (
                <div key={subcategory} className="flex items-center space-x-2">
                  <Checkbox
                    id={subcategory}
                    checked={selectedSubcategories.includes(subcategory)}
                    onCheckedChange={(checked) => 
                      handleSubcategoryChange(subcategory, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={subcategory}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {subcategory}
                  </label>
                </div>
              ))}
            </div>
          </div>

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