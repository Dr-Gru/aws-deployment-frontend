import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { toast } from '@/hooks/use-toast';
import { useGlobalCurrency } from '@/hooks/useGlobalCurrency';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  currency: string;
  quantity: number;
  image_url?: string;
  retailer_id?: string;
  type: 'product' | 'service';
  // Service-specific fields
  vendor_id?: string;
  duration_minutes?: number;
  appointment_date?: string;
  staff_id?: string;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  addService: (service: any, appointmentDetails?: { date: string; time: string; staff_id?: string }) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartSummary: () => { totalItems: number; totalAmount: number; currency: string };
  getProductItems: () => CartItem[];
  getServiceItems: () => CartItem[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const { currency: systemCurrency } = useGlobalCurrency();

  // Load cart from localStorage on mount and normalize currencies
  useEffect(() => {
    const savedCart = localStorage.getItem('urembo_cart');
    if (savedCart) {
      try {
        const cartItems = JSON.parse(savedCart);
        // Normalize all existing cart items to use system currency
        const normalizedItems = cartItems.map((item: CartItem) => ({
          ...item,
          currency: systemCurrency
        }));
        setItems(normalizedItems);
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, [systemCurrency]);

  // Save cart to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem('urembo_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (item: Omit<CartItem, 'quantity'>) => {
    setItems(currentItems => {
      // Normalize currency to system currency
      const normalizedItem = { ...item, currency: systemCurrency };
      const existingItem = currentItems.find(cartItem => cartItem.id === item.id);
      
      if (existingItem) {
        // Update quantity if item already exists
        toast({
          title: "Item updated",
          description: `${item.name} quantity updated in cart`,
        });
        return currentItems.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1, currency: systemCurrency }
            : cartItem
        );
      } else {
        // Add new item
        toast({
          title: "Item added",
          description: `${item.name} added to cart`,
        });
        return [...currentItems, { ...normalizedItem, quantity: 1 }];
      }
    });
  };

  const addService = (service: any, appointmentDetails?: { date: string; time: string; staff_id?: string }) => {
    const serviceItem: CartItem = {
      id: service.id,
      name: service.name,
      price: service.price,
      currency: systemCurrency, // Use system currency instead of service.currency
      quantity: 1,
      image_url: service.image_url,
      vendor_id: service.vendor_id,
      duration_minutes: service.duration_minutes,
      type: 'service',
      appointment_date: appointmentDetails ? `${appointmentDetails.date}T${appointmentDetails.time}` : undefined,
      staff_id: appointmentDetails?.staff_id,
    };

    setItems(currentItems => {
      const existingItem = currentItems.find(cartItem => 
        cartItem.id === service.id && cartItem.type === 'service'
      );
      
      if (existingItem) {
        toast({
          title: "Service updated",
          description: `${service.name} appointment updated in cart`,
        });
        return currentItems.map(cartItem =>
          cartItem.id === service.id && cartItem.type === 'service'
            ? { ...serviceItem }
            : cartItem
        );
      } else {
        toast({
          title: "Service added",
          description: `${service.name} appointment added to cart`,
        });
        return [...currentItems, serviceItem];
      }
    });
  };

  const removeItem = (itemId: string) => {
    setItems(currentItems => {
      const item = currentItems.find(cartItem => cartItem.id === itemId);
      if (item) {
        toast({
          title: "Item removed",
          description: `${item.name} removed from cart`,
        });
      }
      return currentItems.filter(cartItem => cartItem.id !== itemId);
    });
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }

    setItems(currentItems =>
      currentItems.map(cartItem =>
        cartItem.id === itemId
          ? { ...cartItem, quantity }
          : cartItem
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    toast({
      title: "Cart cleared",
      description: "All items removed from cart",
    });
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const getCartSummary = () => {
    // Use system currency for consistency
    const currency = systemCurrency;
    return {
      totalItems,
      totalAmount,
      currency
    };
  };

  const getProductItems = () => items.filter(item => item.type === 'product');
  const getServiceItems = () => items.filter(item => item.type === 'service');

  const value = {
    items,
    totalItems,
    totalAmount,
    addItem,
    addService,
    removeItem,
    updateQuantity,
    clearCart,
    getCartSummary,
    getProductItems,
    getServiceItems,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};