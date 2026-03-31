import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchRestaurantOrders } from '../store/orderSlice';
import { fetchRestaurantProfile } from '../store/restaurantSlice';
import { Package, DollarSign, Clock, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { items: orders } = useSelector((state) => state.orders);
    const { profile } = useSelector((state) => state.restaurant);

    useEffect(() => {
        if (user?.restaurant) {
            dispatch(fetchRestaurantOrders(user.restaurant));
            dispatch(fetchRestaurantProfile(user.restaurant));
        }
    }, [user, dispatch]);

    const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Accepted');
    const preparingOrders = orders.filter(o => o.status === 'Preparing');
    const completedToday = orders.filter(o => {
        const today = new Date().toDateString();
        return o.status === 'Delivered' && new Date(o.deliveredAt).toDateString() === today;
    });
    const totalRevenue = completedToday.reduce((sum, o) => sum + o.totalAmount, 0);

    const statusColors = {
        Pending: 'bg-yellow-100 text-yellow-700',
        Accepted: 'bg-blue-100 text-blue-700',
        Preparing: 'bg-purple-100 text-purple-700',
        Picked: 'bg-indigo-100 text-indigo-700',
        Delivered: 'bg-green-100 text-green-700',
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Welcome, {profile?.name}!</h1>
                <p className="text-gray-600 mt-1">
                    Status: <span className={`font-semibold ${profile?.isOpen ? 'text-green-600' : 'text-gray-600'}`}>
                        {profile?.isOpen ? 'Open' : 'Closed'}
                    </span>
                    {!profile?.isApproved && <span className="ml-2 text-orange-600 font-semibold">(Pending Approval)</span>}
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Pending Orders</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{pendingOrders.length}</p>
                        </div>
                        <Package size={40} className="text-yellow-600" />
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Preparing</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{preparingOrders.length}</p>
                        </div>
                        <Clock size={40} className="text-purple-600" />
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Completed Today</p>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{completedToday.length}</p>
                        </div>
                        <TrendingUp size={40} className="text-green-600" />
                    </div>
                </div>
                <div className="card p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Revenue Today</p>
                            <p className="text-3xl font-bold text-green-600 mt-2">${totalRevenue.toFixed(2)}</p>
                        </div>
                        <DollarSign size={40} className="text-green-600" />
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Orders</h2>
                {orders.length === 0 ? (
                    <div className="card p-8 text-center text-gray-500">
                        <Package size={48} className="mx-auto mb-4 text-gray-300" />
                        <p>No orders yet</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.slice(0, 5).map((order) => (
                            <div key={order._id} className="card p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">Order #{order._id.slice(-6)}</h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {order.user?.name} • {new Date(order.createdAt).toLocaleString()}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-2">
                                            {order.items?.length} items • ${order.totalAmount}
                                        </p>
                                    </div>
                                    <span className={`badge ${statusColors[order.status]}`}>{order.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
