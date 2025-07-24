import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Product } from '@/hooks/useProducts';
import { Service } from '@/hooks/useServices';

interface SearchFilters {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  rating?: number;
  availability?: 'available' | 'any';
  sortBy?: 'relevance' | 'price_low' | 'price_high' | 'rating' | 'newest';
}

interface SearchResults {
  products: Product[];
  services: Service[];
  totalProducts: number;
  totalServices: number;
}

export const useAdvancedSearch = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults>({
    products: [],
    services: [],
    totalProducts: 0,
    totalServices: 0,
  });
  const { user } = useAuth();

  const search = useCallback(async (filters: SearchFilters, page: number = 1, limit: number = 20) => {
    setLoading(true);
    try {
      const offset = (page - 1) * limit;
      
      // Build product query
      let productQuery = supabase
        .from('products')
        .select('*', { count: 'exact' })
        .eq('is_active', true);

      // Build service query
      let serviceQuery = supabase
        .from('services')
        .select('*', { count: 'exact' })
        .eq('is_active', true);

      // Apply text search
      if (filters.query) {
        const searchTerm = `%${filters.query}%`;
        productQuery = productQuery.or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`);
        serviceQuery = serviceQuery.or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`);
      }

      // Apply category filter
      if (filters.category) {
        productQuery = productQuery.eq('category', filters.category);
        serviceQuery = serviceQuery.eq('category', filters.category);
      }

      // Apply price filters
      if (filters.minPrice !== undefined) {
        productQuery = productQuery.gte('price', filters.minPrice);
        serviceQuery = serviceQuery.gte('price', filters.minPrice);
      }
      if (filters.maxPrice !== undefined) {
        productQuery = productQuery.lte('price', filters.maxPrice);
        serviceQuery = serviceQuery.lte('price', filters.maxPrice);
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'price_low':
          productQuery = productQuery.order('price', { ascending: true });
          serviceQuery = serviceQuery.order('price', { ascending: true });
          break;
        case 'price_high':
          productQuery = productQuery.order('price', { ascending: false });
          serviceQuery = serviceQuery.order('price', { ascending: false });
          break;
        case 'newest':
          productQuery = productQuery.order('created_at', { ascending: false });
          serviceQuery = serviceQuery.order('created_at', { ascending: false });
          break;
        default:
          productQuery = productQuery.order('created_at', { ascending: false });
          serviceQuery = serviceQuery.order('created_at', { ascending: false });
      }

      // Apply pagination
      productQuery = productQuery.range(offset, offset + limit - 1);
      serviceQuery = serviceQuery.range(offset, offset + limit - 1);

      const [productResult, serviceResult] = await Promise.all([
        productQuery,
        serviceQuery
      ]);

      if (productResult.error) {
        console.error('Error searching products:', productResult.error);
      }
      if (serviceResult.error) {
        console.error('Error searching services:', serviceResult.error);
      }

      setResults({
        products: productResult.data || [],
        services: serviceResult.data || [],
        totalProducts: productResult.count || 0,
        totalServices: serviceResult.count || 0,
      });

    } catch (error) {
      console.error('Error performing search:', error);
      setResults({
        products: [],
        services: [],
        totalProducts: 0,
        totalServices: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const getPopularSearchTerms = useCallback(async (): Promise<string[]> => {
    // In a real implementation, this would track user searches
    // For now, return some sample popular terms
    return [
      'haircut',
      'massage',
      'electronics',
      'clothing',
      'beauty',
      'fitness',
      'photography',
      'consulting'
    ];
  }, []);

  const getSuggestions = useCallback(async (query: string): Promise<string[]> => {
    if (!query || query.length < 2) return [];

    try {
      // Get suggestions from both products and services
      const [productSuggestions, serviceSuggestions] = await Promise.all([
        supabase
          .from('products')
          .select('name')
          .ilike('name', `%${query}%`)
          .eq('is_active', true)
          .limit(5),
        supabase
          .from('services')
          .select('name')
          .ilike('name', `%${query}%`)
          .eq('is_active', true)
          .limit(5)
      ]);

      const suggestions = [
        ...(productSuggestions.data?.map(p => p.name) || []),
        ...(serviceSuggestions.data?.map(s => s.name) || [])
      ];

      // Remove duplicates and return unique suggestions
      return [...new Set(suggestions)].slice(0, 8);
    } catch (error) {
      console.error('Error getting suggestions:', error);
      return [];
    }
  }, []);

  const getCategories = useCallback(async (): Promise<string[]> => {
    try {
      const [productCategories, serviceCategories] = await Promise.all([
        supabase
          .from('products')
          .select('category')
          .not('category', 'is', null)
          .eq('is_active', true),
        supabase
          .from('services')
          .select('category')
          .not('category', 'is', null)
          .eq('is_active', true)
      ]);

      const categories = [
        ...(productCategories.data?.map(p => p.category).filter(Boolean) || []),
        ...(serviceCategories.data?.map(s => s.category).filter(Boolean) || [])
      ];

      return [...new Set(categories)].sort();
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }, []);

  return {
    results,
    loading,
    search,
    getPopularSearchTerms,
    getSuggestions,
    getCategories,
  };
};