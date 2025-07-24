import { CheckoutForm } from '@/components/payment/CheckoutForm';

const Checkout = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Checkout</h1>
        <p className="text-muted-foreground">
          Complete your purchase
        </p>
      </div>
      <CheckoutForm />
    </div>
  );
};

export default Checkout;