import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FoodCard from '../components/FoodCard';

describe('FoodCard Component', () => {
  const mockItem = {
    id: '1',
    name: 'Test Dish',
    description: 'A delicious test dish',
    price: 150,
    image: 'https://example.com/image.jpg',
    isVeg: true,
    category: 'Main Course',
  };

  const mockOnAddToCart = vi.fn();

  it('renders food item details correctly', () => {
    render(<FoodCard item={mockItem} onAddToCart={mockOnAddToCart} />);
    
    expect(screen.getByText('Test Dish')).toBeInTheDocument();
    expect(screen.getByText('A delicious test dish')).toBeInTheDocument();
    expect(screen.getByText(/₹150/)).toBeInTheDocument();
  });

  it('displays veg indicator for vegetarian items', () => {
    render(<FoodCard item={mockItem} onAddToCart={mockOnAddToCart} />);
    
    // Check for veg indicator (usually a green dot or icon)
    const vegIndicator = screen.getByRole('img', { hidden: true });
    expect(vegIndicator).toBeInTheDocument();
  });

  it('calls onAddToCart when Add to Cart button is clicked', () => {
    render(<FoodCard item={mockItem} onAddToCart={mockOnAddToCart} />);
    
    const addButton = screen.getByRole('button', { name: /add to cart/i });
    fireEvent.click(addButton);
    
    expect(mockOnAddToCart).toHaveBeenCalledWith(mockItem);
    expect(mockOnAddToCart).toHaveBeenCalledTimes(1);
  });

  it('displays fallback image on image load error', () => {
    render(<FoodCard item={mockItem} onAddToCart={mockOnAddToCart} />);
    
    const image = screen.getByRole('img', { name: mockItem.name });
    fireEvent.error(image);
    
    // Check if fallback image is loaded
    expect(image.src).toContain('unsplash.com');
  });

  it('renders non-veg indicator for non-vegetarian items', () => {
    const nonVegItem = { ...mockItem, isVeg: false };
    render(<FoodCard item={nonVegItem} onAddToCart={mockOnAddToCart} />);
    
    // Non-veg indicator should be present (usually a red dot)
    const indicator = screen.getByRole('img', { hidden: true });
    expect(indicator).toBeInTheDocument();
  });
});
