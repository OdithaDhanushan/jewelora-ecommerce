import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartCount, setCartCount] = useState(0);
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            console.log('No token found, skipping cart fetch');
            return;
        }

        try {
            console.log('Fetching cart...');
            setLoading(true);
            const response = await axios.get('http://localhost:3000/api/cart', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log('Cart response:', response.data);
            
            if (response.data.success) {
                const cartData = response.data.data.cart;
                setCart(cartData);
                
                if (cartData && cartData.items && cartData.items.length > 0) {
                    const totalItems = cartData.items.reduce((sum, item) => sum + item.quantity, 0);
                    setCartCount(totalItems);
                    console.log('Cart loaded with', totalItems, 'items');
                } else {
                    setCartCount(0);
                    console.log('Cart is empty');
                }
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
            setCart(null);
            setCartCount(0);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (productId, quantity = 1, customization = {}) => {
        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error('Please login to add to cart');
        }

        try {
            const response = await axios.post(
                'http://localhost:3000/api/cart/add',
                {
                    productId,
                    quantity,
                    customization
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                // Refresh cart data
                await fetchCart();
                return response.data;
            }
        } catch (error) {
            console.error('Add to cart error:', error);
            // Re-throw with better error message for inventory issues
            if (error.response?.data?.message?.includes('Insufficient inventory')) {
                const newError = new Error('This item is currently out of stock');
                newError.response = error.response;
                throw newError;
            }
            throw error;
        }
    };

    const updateCartItem = async (itemId, quantity) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await axios.put(
                `http://localhost:3000/api/cart/item/${itemId}`,
                { quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                await fetchCart();
                return response.data;
            }
        } catch (error) {
            console.error('Update cart item error:', error);
            throw error;
        }
    };

    const removeFromCart = async (itemId) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await axios.delete(
                `http://localhost:3000/api/cart/item/${itemId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                await fetchCart();
                return response.data;
            }
        } catch (error) {
            console.error('Remove from cart error:', error);
            throw error;
        }
    };

    const clearCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const response = await axios.delete(
                'http://localhost:3000/api/cart/clear',
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                // Immediately update local state
                setCart(null);
                setCartCount(0);
                // Then fetch fresh data
                await fetchCart();
                return response.data;
            }
        } catch (error) {
            console.error('Clear cart error:', error);
            throw error;
        }
    };

    const refreshCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            console.log('No token found, clearing cart');
            setCart(null);
            setCartCount(0);
            return;
        }

        try {
            console.log('Refreshing cart...');
            setLoading(true);
            const response = await axios.get('http://localhost:3000/api/cart', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log('Refresh cart response:', response.data);
            
            if (response.data.success) {
                const cartData = response.data.data.cart;
                setCart(cartData);
                
                if (cartData && cartData.items && cartData.items.length > 0) {
                    const totalItems = cartData.items.reduce((sum, item) => sum + item.quantity, 0);
                    setCartCount(totalItems);
                    console.log('Cart refreshed with', totalItems, 'items');
                } else {
                    setCartCount(0);
                    console.log('Cart refreshed - empty');
                }
            } else {
                setCart(null);
                setCartCount(0);
            }
        } catch (error) {
            console.error('Error refreshing cart:', error);
            setCart(null);
            setCartCount(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            fetchCart();
        } else {
            // Clear cart state if no token
            setCart(null);
            setCartCount(0);
        }
    }, []);

    const value = {
        cart,
        cartCount,
        loading,
        fetchCart,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        refreshCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};
