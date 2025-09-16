import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';
import { Product } from '@/hooks/useProducts';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';
import { useNavigate } from 'react-router-dom';
import { LikeButton } from '@/components/ui/LikeButton';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const { formatPrice } = useGlobalCurrency();
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/product/${product.id}`);
  };

  return (
    <Card className="h-full flex flex-col cursor-pointer transition-shadow" onClick={handleClick}>
      {product.image_url && (
        <div className="aspect-square overflow-hidden rounded-t-lg relative">
          <img 
            src={product.image_url} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform"
          />
          <div className="absolute top-2 right-2">
            <LikeButton 
              itemId={product.id} 
              itemType="product" 
              size="sm"
            />
          </div>
        </div>
      )}
      
      <CardHeader className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2" style={{ color: 'hsl(var(--title-blue))' }}>{product.name}</CardTitle>
          {product.category && (
            <Badge variant="secondary" className="shrink-0">
              {product.category}
            </Badge>
          )}
        </div>
        {product.description && (
          <CardDescription className="line-clamp-3" style={{ color: 'hsl(var(--text-gray))' }}>
            {product.description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
          <span className="text-2xl font-bold" style={{ color: 'hsl(var(--price-red))' }}>
            {formatPrice(product.price)}
          </span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Package className="h-4 w-4" />
            <span>{product.stock_quantity} in stock</span>
          </div>
        </div>
      </CardContent>

    </Card>
  );
};