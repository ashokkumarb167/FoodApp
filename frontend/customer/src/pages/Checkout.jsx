import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { placeOrder } from '../store/orderSlice';
import { clearCart } from '../store/cartSlice';
import { MapPin } from 'lucide-react';

const Checkout = () => {
    const { items, total } = useSelector((state) => state.cart);
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [customerNotes, setCustomerNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);

        const orderData = {
            items: items.map(item => ({
                menuItem: item.menuItem._id,
                quantity: item.quantity,
                selectedVariation: item.selectedVariation,
                selectedAddons: item.selectedAddons,
                itemTotal: item.itemTotal,
            })),
            deliveryAddress,
            totalAmount: total + 2, // Including delivery fee
            customerNotes,
        };

        try {
            const result = await dispatch(placeOrder(orderData)).unwrap();
            dispatch(clearCart());
            navigate(`/order-tracking/${result._id}`);
        } catch (error) {
            console.error('Failed to place order:', error);
        } finally {
            setLoading(false);
        }
    };

    if (items.length === 0) {
        navigate('/cart');
        return null;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <form onSubmit={handlePlaceOrder} className="space-y-6">
                        <div className="card p-6">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <MapPin size={24} className="text-primary-600" />
                                Delivery Address
                            </h2>
                            <textarea
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                required
                                className="input-field"
                                rows="4"
                                placeholder="Enter your complete delivery address..."
                            />
                        </div>

                        <div className="card p-6">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Special Instructions</h2>
                            <textarea
                                value={customerNotes}
                                onChange={(e) => setCustomerNotes(e.target.value)}
                                className="input-field"
                                rows="3"
                                placeholder="Any special requests? (optional)"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary py-4 text-lg disabled:opacity-50"
                        >
                            {loading ? 'Placing Order...' : 'Place Order'}
                        </button>
                    </form>
                </div>

                <div className="lg:col-span-1">
                    <div className="card p-6 sticky top-24">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>
                        <div className="space-y-3 mb-4">
                            {items.map((item, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                    <span className="text-gray-600">
                                        {item.menuItem.name} x {item.quantity}
                                    </span>
                                    <span className="font-medium">${item.itemTotal.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="border-t pt-3 space-y-2">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Delivery Fee</span>
                                <span>$2.00</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-gray-800">
                                <span>Total</span>
                                <span>${(total + 2).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
