import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchEarnings } from '../store/profileSlice';
import { DollarSign, TrendingUp, Package } from 'lucide-react';

const Earnings = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { earnings } = useSelector((state) => state.profile);

    useEffect(() => {
        if (user) {
            dispatch(fetchEarnings(user._id));
        }
    }, [user, dispatch]);

    if (!earnings) {
        return (
            <div className="container mx-auto px-4 py-16">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Earnings</h1>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Earnings</p>
                            <p className="text-3xl font-bold text-green-600 mt-2">
                                ${earnings.totalEarnings?.toFixed(2) || '0.00'}
                            </p>
                        </div>
                        <DollarSign size={40} className="text-green-600" />
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Deliveries</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{earnings.totalDeliveries || 0}</p>
                        </div>
                        <Package size={40} className="text-primary-600" />
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Average per Delivery</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">
                                ${earnings.totalDeliveries > 0
                                    ? (earnings.totalEarnings / earnings.totalDeliveries).toFixed(2)
                                    : '0.00'}
                            </p>
                        </div>
                        <TrendingUp size={40} className="text-blue-600" />
                    </div>
                </div>
            </div>

            {/* Completed Orders */}
            <div className="card p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Completed Deliveries</h2>
                {earnings.completedOrders?.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">No completed deliveries yet</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Order ID</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {earnings.completedOrders?.map((order) => (
                                    <tr key={order._id} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-4 text-sm">#{order._id.slice(-6)}</td>
                                        <td className="py-3 px-4 text-sm">{order.user?.name}</td>
                                        <td className="py-3 px-4 text-sm text-gray-500">
                                            {new Date(order.deliveredAt || order.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 px-4 text-sm font-medium text-green-600">
                                            ${order.totalAmount}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Earnings;
