import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateQuantity, removeFromCart } from '../store/cartSlice';
import { Trash2, ShoppingBag, Plus, Minus } from 'lucide-react';

const Cart = () => {
    const { items, total } = useSelector((state) => state.cart);
    const { isAuthenticated } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleCheckout = () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        navigate('/checkout');
    };

    if (items.length === 0) {
        return (
            <div className="container mx-auto px-4 py-16">
                <div className="text-center">
                    <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
                    <p className="text-gray-600 mb-8">Add some delicious items to get started!</p>
                    <button onClick={() => navigate('/')} className="btn-primary">
                        Browse Menu
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                    {items.map((item, index) => (
                        <div key={index} className="card p-4">
                            <div className="flex gap-4">
                                {item.menuItem.images?.[0] && (
                                    <img
                                        src={item.menuItem.images[0]}
                                        alt={item.menuItem.name}
                                        className="w-24 h-24 object-cover rounded-lg"
                                    />
                                )}
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-800">{item.menuItem.name}</h3>
                                    {item.selectedVariation && (
                                        <p className="text-sm text-gray-600">Size: {item.selectedVariation.name}</p>
                                    )}
                                    {item.selectedAddons.length > 0 && (
                                        <p className="text-sm text-gray-600">
                                            Add-ons: {item.selectedAddons.map(a => a.name).join(', ')}
                                        </p>
                                    )}
                                    <p className="text-lg font-bold text-primary-600 mt-2">${item.itemTotal.toFixed(2)}</p>
                                </div>
                                <div className="flex flex-col items-end justify-between">
                                    <button
                                        onClick={() => dispatch(removeFromCart(index))}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => dispatch(updateQuantity({ index, quantity: Math.max(1, item.quantity - 1) }))}
                                            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <span className="font-semibold w-8 text-center">{item.quantity}</span>
                                        <button
                                            onClick={() => dispatch(updateQuantity({ index, quantity: item.quantity + 1 }))}
                                            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="lg:col-span-1">
                    <div className="card p-6 sticky top-24">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Delivery Fee</span>
                                <span>$2.00</span>
                            </div>
                            <div className="border-t pt-3 flex justify-between text-lg font-bold text-gray-800">
                                <span>Total</span>
                                <span>${(total + 2).toFixed(2)}</span>
                            </div>
                        </div>
                        <button onClick={handleCheckout} className="w-full btn-primary">
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
