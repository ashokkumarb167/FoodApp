import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchRiderOrders, updateOrderStatus } from '../store/orderSlice';
import { fetchRiderProfile } from '../store/profileSlice';
import { MapPin, User, Phone, Package, CheckCircle } from 'lucide-react';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { items: orders, loading } = useSelector((state) => state.orders);
    const { data: profile } = useSelector((state) => state.profile);

    useEffect(() => {
        if (user) {
            dispatch(fetchRiderOrders(user._id));
            dispatch(fetchRiderProfile(user._id));
        }
    }, [user, dispatch]);

    const handleStatusUpdate = async (orderId, status) => {
        await dispatch(updateOrderStatus({ orderId, status }));
    };

    const activeOrders = orders.filter(o => !['Delivered', 'Cancelled'].includes(o.status));
    const completedOrders = orders.filter(o => o.status === 'Delivered');

    const statusColors = {
        Accepted: 'bg-blue-100 text-blue-700',
        Preparing: 'bg-purple-100 text-purple-700',
        Picked: 'bg-indigo-100 text-indigo-700',
        Delivered: 'bg-green-100 text-green-700',
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Welcome, {user?.name}!</h1>
                <p className="text-gray-600 mt-1">
                    Status: <span className={`font-semibold ${profile?.isAvailable ? 'text-green-600' : 'text-gray-600'}`}>
                        {profile?.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Active Orders</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{activeOrders.length}</p>
                        </div>
                        <Package size={40} className="text-primary-600" />
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Completed Today</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{completedOrders.length}</p>
                        </div>
                        <CheckCircle size={40} className="text-green-600" />
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Deliveries</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{profile?.totalDeliveries || 0}</p>
                        </div>
                        <Package size={40} className="text-blue-600" />
                    </div>
                </div>
            </div>

            {/* Active Orders */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Active Deliveries</h2>
                {loading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : activeOrders.length === 0 ? (
                    <div className="card p-8 text-center text-gray-500">
                        <Package size={48} className="mx-auto mb-4 text-gray-300" />
                        <p>No active deliveries</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {activeOrders.map((order) => (
                            <div key={order._id} className="card p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">Order #{order._id.slice(-6)}</h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {new Date(order.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    <span className={`badge ${statusColors[order.status]}`}>{order.status}</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="flex items-start gap-2">
                                        <User size={18} className="text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Customer</p>
                                            <p className="text-sm text-gray-600">{order.user?.name}</p>
                                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                                <Phone size={12} />
                                                {order.user?.phone}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <MapPin size={18} className="text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Delivery Address</p>
                                            <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <p className="text-sm font-medium text-gray-700 mb-2">Items:</p>
                                    <div className="space-y-1 mb-4">
                                        {order.items?.map((item, idx) => (
                                            <div key={idx} className="flex justify-between text-sm">
                                                <span className="text-gray-600">{item.menuItem?.name} x {item.quantity}</span>
                                                <span className="font-medium">${item.itemTotal}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between items-center font-bold text-lg">
                                        <span>Total</span>
                                        <span className="text-primary-600">${order.totalAmount}</span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t flex gap-3">
                                    {order.status === 'Preparing' && (
                                        <button
                                            onClick={() => handleStatusUpdate(order._id, 'Picked')}
                                            className="flex-1 btn-primary"
                                        >
                                            Mark as Picked Up
                                        </button>
                                    )}
                                    {order.status === 'Picked' && (
                                        <button
                                            onClick={() => handleStatusUpdate(order._id, 'Delivered')}
                                            className="flex-1 btn-success"
                                        >
                                            Mark as Delivered
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Recent Completed */}
            {completedOrders.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Recently Completed</h2>
                    <div className="space-y-4">
                        {completedOrders.slice(0, 3).map((order) => (
                            <div key={order._id} className="card p-4 bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-800">Order #{order._id.slice(-6)}</p>
                                        <p className="text-sm text-gray-500">{order.user?.name}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-600">${order.totalAmount}</p>
                                        <span className="badge bg-green-100 text-green-700">Delivered</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
