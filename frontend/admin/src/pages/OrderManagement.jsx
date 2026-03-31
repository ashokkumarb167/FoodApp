import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchOrders, assignOrderToRider, updateOrderStatus } from '../store/orderSlice';
import { fetchAvailableRiders } from '../store/riderSlice';
import { Clock, User, MapPin, Package } from 'lucide-react';
import socketService from '../services/socket';
import { addNewOrder, updateOrder } from '../store/orderSlice';

const OrderManagement = () => {
    const dispatch = useDispatch();
    const { items: orders, loading } = useSelector((state) => state.orders);
    const { availableRiders } = useSelector((state) => state.riders);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedRider, setSelectedRider] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        dispatch(fetchOrders({}));
        dispatch(fetchAvailableRiders());

        // Listen for real-time order updates
        socketService.on('newOrder', (order) => {
            dispatch(addNewOrder(order));
        });

        socketService.on('orderUpdated', (order) => {
            dispatch(updateOrder(order));
        });

        return () => {
            socketService.off('newOrder');
            socketService.off('orderUpdated');
        };
    }, [dispatch]);

    const handleAssignRider = async () => {
        if (selectedOrder && selectedRider) {
            await dispatch(assignOrderToRider({ orderId: selectedOrder._id, riderId: selectedRider }));
            setSelectedOrder(null);
            setSelectedRider('');
        }
    };

    const handleStatusUpdate = async (orderId, status) => {
        await dispatch(updateOrderStatus({ orderId, status }));
    };

    const filteredOrders = statusFilter
        ? orders.filter((o) => o.status === statusFilter)
        : orders;

    const statusColors = {
        Pending: 'bg-yellow-100 text-yellow-700',
        Accepted: 'bg-blue-100 text-blue-700',
        Preparing: 'bg-purple-100 text-purple-700',
        Picked: 'bg-indigo-100 text-indigo-700',
        Delivered: 'bg-green-100 text-green-700',
        Cancelled: 'bg-red-100 text-red-700',
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
                    <p className="text-gray-500 mt-1">Manage and track all orders</p>
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="input-field w-48"
                >
                    <option value="">All Orders</option>
                    <option value="Pending">Pending</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Picked">Picked</option>
                    <option value="Delivered">Delivered</option>
                </select>
            </div>

            {loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredOrders.map((order) => (
                        <div key={order._id} className="card hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Order #{order._id.slice(-6)}</h3>
                                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                        <Clock size={14} />
                                        {new Date(order.createdAt).toLocaleString()}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
                                    {order.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="flex items-start gap-2">
                                    <User size={18} className="text-gray-400 mt-1" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">Customer</p>
                                        <p className="text-sm text-gray-600">{order.user?.name}</p>
                                        <p className="text-xs text-gray-500">{order.user?.phone}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <MapPin size={18} className="text-gray-400 mt-1" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">Delivery Address</p>
                                        <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Package size={18} className="text-gray-400 mt-1" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">Total Amount</p>
                                        <p className="text-lg font-bold text-primary-600">${order.totalAmount}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <p className="text-sm font-medium text-gray-700 mb-2">Items:</p>
                                <div className="space-y-1">
                                    {order.items?.map((item, idx) => (
                                        <div key={idx} className="flex justify-between text-sm">
                                            <span className="text-gray-600">{item.menuItem?.name} x {item.quantity}</span>
                                            <span className="text-gray-800 font-medium">${item.itemTotal}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {order.status === 'Pending' && (
                                <div className="mt-4 pt-4 border-t">
                                    <button
                                        onClick={() => setSelectedOrder(order)}
                                        className="btn-primary w-full"
                                    >
                                        Assign to Rider
                                    </button>
                                </div>
                            )}

                            {order.rider && (
                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-sm font-medium text-gray-700">Assigned Rider:</p>
                                    <p className="text-sm text-gray-600">{order.rider.name} - {order.rider.phone}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Assign Rider Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Assign Rider</h2>
                        <p className="text-sm text-gray-600 mb-4">Order #{selectedOrder._id.slice(-6)}</p>
                        <select
                            value={selectedRider}
                            onChange={(e) => setSelectedRider(e.target.value)}
                            className="input-field mb-4"
                        >
                            <option value="">Select Rider</option>
                            {availableRiders.map((rider) => (
                                <option key={rider._id} value={rider.user._id}>
                                    {rider.user.name} - {rider.user.phone}
                                </option>
                            ))}
                        </select>
                        <div className="flex gap-3">
                            <button
                                onClick={handleAssignRider}
                                disabled={!selectedRider}
                                className="flex-1 btn-primary disabled:opacity-50"
                            >
                                Assign
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedOrder(null);
                                    setSelectedRider('');
                                }}
                                className="flex-1 btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderManagement;
