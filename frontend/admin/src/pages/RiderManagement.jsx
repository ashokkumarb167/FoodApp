import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchRiders } from '../store/riderSlice';
import { User, MapPin, DollarSign, Package, CheckCircle, XCircle } from 'lucide-react';

const RiderManagement = () => {
    const dispatch = useDispatch();
    const { items: riders, loading } = useSelector((state) => state.riders);

    useEffect(() => {
        dispatch(fetchRiders());
    }, [dispatch]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Rider Management</h1>
                <p className="text-gray-500 mt-1">Manage delivery riders and track performance</p>
            </div>

            {loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {riders.map((rider) => (
                        <div key={rider._id} className="card hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                                        <User size={24} className="text-primary-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">{rider.name}</h3>
                                        <p className="text-sm text-gray-500">{rider.email}</p>
                                    </div>
                                </div>
                                {rider.profile?.isAvailable ? (
                                    <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                        <CheckCircle size={14} />
                                        Available
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                                        <XCircle size={14} />
                                        Busy
                                    </span>
                                )}
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-sm">
                                    <MapPin size={16} className="text-gray-400" />
                                    <span className="text-gray-600">
                                        {rider.profile?.vehicleType || 'No vehicle info'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t">
                                    <div className="flex items-center gap-2">
                                        <Package size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Total Deliveries</p>
                                            <p className="text-lg font-bold text-gray-800">
                                                {rider.profile?.totalDeliveries || 0}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <DollarSign size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Earnings</p>
                                            <p className="text-lg font-bold text-green-600">
                                                ${rider.profile?.totalEarnings?.toFixed(2) || '0.00'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-3 border-t">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Rating</span>
                                        <div className="flex items-center gap-1">
                                            <span className="text-yellow-500">★</span>
                                            <span className="text-sm font-medium text-gray-800">
                                                {rider.profile?.rating?.toFixed(1) || '5.0'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-3 border-t">
                                    <p className="text-xs text-gray-500">Contact</p>
                                    <p className="text-sm text-gray-700 font-medium">{rider.phone}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {riders.length === 0 && !loading && (
                <div className="text-center py-12 text-gray-500">
                    <User size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>No riders registered yet</p>
                </div>
            )}
        </div>
    );
};

export default RiderManagement;
