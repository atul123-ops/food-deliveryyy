import { describe, it, expect, beforeEach } from 'vitest';
import { useCart, computeSubtotal, computeGst, computeDeliveryFee, computeGrandTotal } from '../store/cartStore';

describe('Cart Store', () => {
  beforeEach(() => {
    // Reset cart before each test
    const { clearCart } = useCart.getState();
    clearCart();
  });

  describe('Cart Operations', () => {
    it('should add item to cart', () => {
      const { addItem, items } = useCart.getState();
      
      const testItem = {
        id: '1',
        name: 'Test Item',
        price: 100,
        quantity: 1,
      };
      
      addItem(testItem);
      
      expect(useCart.getState().items).toHaveLength(1);
      expect(useCart.getState().items[0]).toMatchObject(testItem);
    });

    it('should increase quantity when adding existing item', () => {
      const { addItem } = useCart.getState();
      
      const testItem = {
        id: '1',
        name: 'Test Item',
        price: 100,
        quantity: 1,
      };
      
      addItem(testItem);
      addItem(testItem);
      
      const items = useCart.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    });

    it('should remove item from cart', () => {
      const { addItem, removeItem } = useCart.getState();
      
      const testItem = { id: '1', name: 'Test Item', price: 100, quantity: 1 };
      addItem(testItem);
      removeItem('1');
      
      expect(useCart.getState().items).toHaveLength(0);
    });

    it('should clear cart', () => {
      const { addItem, clearCart } = useCart.getState();
      
      addItem({ id: '1', name: 'Item 1', price: 100, quantity: 1 });
      addItem({ id: '2', name: 'Item 2', price: 200, quantity: 1 });
      
      clearCart();
      
      expect(useCart.getState().items).toHaveLength(0);
    });
  });

  describe('Price Calculations', () => {
    it('should calculate subtotal correctly', () => {
      const items = [
        { id: '1', price: 100, quantity: 2 },
        { id: '2', price: 150, quantity: 1 },
      ];
      
      const subtotal = computeSubtotal(items);
      expect(subtotal).toBe(350); // (100*2) + (150*1)
    });

    it('should calculate GST as 5% of subtotal', () => {
      const subtotal = 200;
      const gst = computeGst(subtotal);
      expect(gst).toBe(10); // 5% of 200
    });

    it('should calculate delivery fee correctly for delivery orders', () => {
      const subtotal = 300;
      const deliveryFee = computeDeliveryFee(subtotal, null, 'delivery');
      expect(deliveryFee).toBe(40); // Below ₹499, so ₹40
    });

    it('should waive delivery fee for orders above ₹499', () => {
      const subtotal = 500;
      const deliveryFee = computeDeliveryFee(subtotal, null, 'delivery');
      expect(deliveryFee).toBe(0); // Above ₹499, free delivery
    });

    it('should not charge delivery fee for dine-in orders', () => {
      const subtotal = 300;
      const deliveryFee = computeDeliveryFee(subtotal, null, 'dine-in');
      expect(deliveryFee).toBe(0);
    });

    it('should not charge delivery fee for takeaway orders', () => {
      const subtotal = 300;
      const deliveryFee = computeDeliveryFee(subtotal, null, 'takeaway');
      expect(deliveryFee).toBe(0);
    });

    it('should waive delivery fee with FREESHIP promo', () => {
      const subtotal = 300;
      const deliveryFee = computeDeliveryFee(subtotal, 'freeship', 'delivery');
      expect(deliveryFee).toBe(0);
    });

    it('should calculate grand total correctly', () => {
      const subtotal = 200;
      const gst = 10;
      const platformFee = 5;
      const deliveryFee = 40;
      const discount = 20;
      
      const grandTotal = computeGrandTotal(subtotal, gst, platformFee, deliveryFee, discount);
      expect(grandTotal).toBe(235); // 200 + 10 + 5 + 40 - 20
    });
  });

  describe('Promo Codes', () => {
    it('should apply WELCOME10 promo code (10% discount)', () => {
      const { applyPromo, subtotal } = useCart.getState();
      
      // Add items first
      const { addItem } = useCart.getState();
      addItem({ id: '1', name: 'Item', price: 200, quantity: 1 });
      
      applyPromo('WELCOME10');
      
      const state = useCart.getState();
      expect(state.promoCode).toBe('WELCOME10');
      expect(state.discount).toBe(20); // 10% of 200
    });

    it('should apply SHIV20 promo code (20% discount)', () => {
      const { addItem, applyPromo } = useCart.getState();
      
      addItem({ id: '1', name: 'Item', price: 200, quantity: 1 });
      applyPromo('SHIV20');
      
      const state = useCart.getState();
      expect(state.promoCode).toBe('SHIV20');
      expect(state.discount).toBe(40); // 20% of 200
    });

    it('should reject invalid promo code', () => {
      const { applyPromo } = useCart.getState();
      
      const result = applyPromo('INVALID');
      
      expect(result).toBe(false);
      expect(useCart.getState().promoCode).toBeNull();
    });

    it('should remove promo code', () => {
      const { addItem, applyPromo, removePromo } = useCart.getState();
      
      addItem({ id: '1', name: 'Item', price: 200, quantity: 1 });
      applyPromo('WELCOME10');
      removePromo();
      
      const state = useCart.getState();
      expect(state.promoCode).toBeNull();
      expect(state.discount).toBe(0);
    });
  });
});
