import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchOrders } from '../store/orderSlice';
import { fetchAllRestaurants } from '../store/restaurantSlice';
import { fetchRiders } from '../store/riderSlice';
import { Package, Users, ShoppingBag, DollarSign, TrendingUp, Store } from 'lucide-react';
import socketService from '../services/socket';
import { addNewOrder } from '../store/orderSlice';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { items: orders, total } = useSelector((state) => state.orders);
    const { items: restaurants } = useSelector((state) => state.restaurants);
    const { items: riders } = useSelector((state) => state.riders);
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0,
        activeRiders: 0,
    });

    useEffect(() => {
        dispatch(fetchOrders({}));
        dispatch(fetchAllRestaurants());
        dispatch(fetchRiders());

        // Listen for new orders via Socket.io
        socketService.on('newOrder', (order) => {
            dispatch(addNewOrder(order));
        });

        return () => {
            socketService.off('newOrder');
        };
    }, [dispatch]);

    useEffect(() => {
        if (orders.length > 0) {
            const pending = orders.filter((o) => o.status === 'Pending').length;
            const revenue = orders
                .filter((o) => o.status === 'Delivered')
                .reduce((sum, o) => sum + o.totalAmount, 0);
            const active = riders.filter((r) => r.profile?.isAvailable).length;

            setStats({
                totalOrders: total,
                pendingOrders: pending,
                totalRevenue: revenue,
                activeRiders: active,
            });
        }
    }, [orders, total, riders]);

    const statCards = [
        {
            title: 'Total Orders',
            value: stats.totalOrders,
            icon: ShoppingBag,
            color: 'bg-blue-500',
            trend: '+12%',
        },
        {
            title: 'Pending Orders',
            value: stats.pendingOrders,
            icon: Package,
            color: 'bg-orange-500',
            trend: '-5%',
        },
        {
            title: 'Total Revenue',
            value: `$${stats.totalRevenue.toFixed(2)}`,
            icon: DollarSign,
            color: 'bg-green-500',
            trend: '+18%',
        },
        {
            title: 'Active Riders',
            value: stats.activeRiders,
            icon: Users,
            color: 'bg-purple-500',
            trend: '+3',
        },
    ];

    const recentOrders = orders.slice(0, 5);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                <p className="text-gray-500 mt-1">Monitor your platform's performance</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <div key={index} className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                                <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
                                <div className="flex items-center gap-1 mt-2">
                                    <TrendingUp size={16} className="text-green-500" />
                                    <span className="text-sm text-green-500 font-medium">{stat.trend}</span>
                                </div>
                            </div>
                            <div className={`${stat.color} w-14 h-14 rounded-lg flex items-center justify-center`}>
                                <stat.icon size={28} className="text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Orders */}
            <div className="card">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Orders</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b">
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Order ID</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Amount</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map((order) => (
                                <tr key={order._id} className="border-b hover:bg-gray-50">
                                    <td className="py-3 px-4 text-sm">#{order._id.slice(-6)}</td>
                                    <td className="py-3 px-4 text-sm">{order.user?.name}</td>
                                    <td className="py-3 px-4 text-sm font-medium">${order.totalAmount}</td>
                                    <td className="py-3 px-4">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === 'Delivered'
                                                ? 'bg-green-100 text-green-700'
                                                : order.status === 'Pending'
                                                    ? 'bg-orange-100 text-orange-700'
                                                    : 'bg-blue-100 text-blue-700'
                                                }`}
                                        >
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-sm text-gray-500">
                                        {new Date(order.createdAt).toLocaleTimeString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {recentOrders.length === 0 && (
                        <div className="text-center py-8 text-gray-500">No orders yet</div>
                    )}
                </div>
            </div>

            {/* Restaurants and Riders Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Restaurants</h2>
                    <div className="space-y-2">
                        {restaurants.slice(0, 5).map((restaurant) => (
                            <div key={restaurant._id} className="flex items-center justify-between py-2">
                                <div>
                                    <p className="text-gray-700 font-medium">{restaurant.name}</p>
                                    <p className="text-xs text-gray-500">{restaurant.cuisineTypes?.join(', ')}</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className={`px-2 py-1 rounded text-xs ${restaurant.isApproved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {restaurant.isApproved ? 'Approved' : 'Pending'}
                                    </span>
                                    <span className={`px-2 py-1 rounded text-xs ${restaurant.isOpen ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                                        {restaurant.isOpen ? 'Open' : 'Closed'}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {restaurants.length === 0 && (
                            <div className="text-center py-4 text-gray-500">No restaurants yet</div>
                        )}
                    </div>
                </div>

                <div className="card">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Riders Status</h2>
                    <div className="space-y-2">
                        {riders.slice(0, 5).map((rider) => (
                            <div key={rider._id} className="flex items-center justify-between py-2">
                                <div>
                                    <p className="text-gray-700 font-medium">{rider.name}</p>
                                    <p className="text-xs text-gray-500">{rider.email}</p>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs ${rider.profile?.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                    {rider.profile?.isAvailable ? 'Available' : 'Busy'}
                                </span>
                            </div>
                        ))}
                        {riders.length === 0 && (
                            <div className="text-center py-4 text-gray-500">No riders yet</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
