import { ProductList } from '@/components/products/ProductList';

const Shop = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Shop Products</h1>
        <p className="text-muted-foreground">
          Browse our collection of beauty and cosmetic products
        </p>
      </div>
      <ProductList />
    </div>
  );
};

export default Shop;