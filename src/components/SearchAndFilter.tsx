'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, X } from 'lucide-react';

interface SearchAndFilterProps {
  onFilter: (filters: FilterOptions) => void;
  onClose: () => void;
}

export interface FilterOptions {
  searchText: string;
  type: 'all' | 'income' | 'expense';
}

export default function SearchAndFilter({ onFilter, onClose }: SearchAndFilterProps) {
  const [filters, setFilters] = useState<FilterOptions>({
    searchText: '',
    type: 'all'
  });

  const handleApplyFilters = () => {
    onFilter(filters);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">البحث والفلترة</h2>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <Input
              placeholder="ابحث في الوصف..."
              value={filters.searchText}
              onChange={(e) => setFilters(prev => ({ ...prev, searchText: e.target.value }))}
            />

            <div className="grid grid-cols-3 gap-2">
              {['all', 'income', 'expense'].map((type) => (
                <Button
                  key={type}
                  variant={filters.type === type ? "default" : "outline"}
                  onClick={() => setFilters(prev => ({ ...prev, type: type as any }))}
                  size="sm"
                >
                  {type === 'all' ? 'الكل' : type === 'income' ? 'دخل' : 'نفقة'}
                </Button>
              ))}
            </div>

            <Button onClick={handleApplyFilters} className="w-full">
              <Search className="w-4 h-4 mr-2" />
              تطبيق
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
