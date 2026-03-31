import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMyOrders } from '../store/orderSlice';
import { useNavigate } from 'react-router-dom';
import { Package, Clock } from 'lucide-react';

const OrderHistory = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { myOrders, loading } = useSelector((state) => state.orders);

    useEffect(() => {
        dispatch(fetchMyOrders());
    }, [dispatch]);

    const statusColors = {
        Pending: 'bg-yellow-100 text-yellow-700',
        Accepted: 'bg-blue-100 text-blue-700',
        Preparing: 'bg-purple-100 text-purple-700',
        Picked: 'bg-indigo-100 text-indigo-700',
        Delivered: 'bg-green-100 text-green-700',
        Cancelled: 'bg-red-100 text-red-700',
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-16">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

    if (myOrders.length === 0) {
        return (
            <div className="container mx-auto px-4 py-16">
                <div className="text-center">
                    <Package size={64} className="mx-auto text-gray-300 mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
                    <p className="text-gray-600 mb-8">Start ordering to see your order history</p>
                    <button onClick={() => navigate('/')} className="btn-primary">
                        Browse Menu
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Order History</h1>

            <div className="space-y-4">
                {myOrders.map((order) => (
                    <div
                        key={order._id}
                        onClick={() => navigate(`/order-tracking/${order._id}`)}
                        className="card p-6 cursor-pointer hover:shadow-lg transition-shadow"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Order #{order._id.slice(-6)}</h3>
                                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                    <Clock size={14} />
                                    {new Date(order.createdAt).toLocaleString()}
                                </p>
                            </div>
                            <span className={`badge ${statusColors[order.status]}`}>
                                {order.status}
                            </span>
                        </div>

                        <div className="space-y-2 mb-4">
                            {order.items?.slice(0, 3).map((item, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                    <span className="text-gray-600">
                                        {item.menuItem?.name} x {item.quantity}
                                    </span>
                                    <span className="font-medium">${item.itemTotal}</span>
                                </div>
                            ))}
                            {order.items?.length > 3 && (
                                <p className="text-sm text-gray-500">+ {order.items.length - 3} more items</p>
                            )}
                        </div>

                        <div className="border-t pt-4 flex justify-between items-center">
                            <span className="text-gray-600">Total Amount</span>
                            <span className="text-xl font-bold text-primary-600">${order.totalAmount}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderHistory;
