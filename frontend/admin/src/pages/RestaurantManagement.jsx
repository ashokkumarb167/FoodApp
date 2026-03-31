import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllRestaurants, approveRestaurant } from '../store/restaurantSlice';
import { Store, CheckCircle, XCircle, MapPin, Star } from 'lucide-react';

const RestaurantManagement = () => {
    const dispatch = useDispatch();
    const { items: restaurants, loading } = useSelector((state) => state.restaurants);

    useEffect(() => {
        dispatch(fetchAllRestaurants());
    }, [dispatch]);

    const handleApprove = async (id, isApproved) => {
        await dispatch(approveRestaurant({ id, isApproved }));
    };

    const pendingRestaurants = restaurants.filter(r => !r.isApproved);
    const approvedRestaurants = restaurants.filter(r => r.isApproved);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Restaurant Management</h1>

            {/* Pending Approvals */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Pending Approvals</h2>
                {loading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : pendingRestaurants.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-8 text-center text-gray-500">
                        <Store size={48} className="mx-auto mb-4 text-gray-300" />
                        <p>No pending approvals</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {pendingRestaurants.map((restaurant) => (
                            <div key={restaurant._id} className="bg-white rounded-xl shadow-md p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="text-xl font-semibold text-gray-800">{restaurant.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1">{restaurant.description}</p>
                                    </div>
                                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                                        Pending
                                    </span>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-start gap-2">
                                        <MapPin size={16} className="text-gray-400 mt-1" />
                                        <p className="text-sm text-gray-600">
                                            {restaurant.address?.street}, {restaurant.address?.city}, {restaurant.address?.postalCode}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Store size={16} className="text-gray-400" />
                                        <div className="flex flex-wrap gap-1">
                                            {restaurant.cuisineTypes?.map((cuisine) => (
                                                <span key={cuisine} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                                    {cuisine}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        <p>Owner: {restaurant.owner?.name}</p>
                                        <p>Email: {restaurant.owner?.email}</p>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4 border-t">
                                    <button
                                        onClick={() => handleApprove(restaurant._id, true)}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle size={18} />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleApprove(restaurant._id, false)}
                                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={18} />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Approved Restaurants */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Approved Restaurants</h2>
                {approvedRestaurants.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-8 text-center text-gray-500">
                        <p>No approved restaurants yet</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {approvedRestaurants.map((restaurant) => (
                            <div key={restaurant._id} className="bg-white rounded-xl shadow-md p-6">
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-lg font-semibold text-gray-800">{restaurant.name}</h3>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${restaurant.isOpen ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                        }`}>
                                        {restaurant.isOpen ? 'Open' : 'Closed'}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 mb-3">{restaurant.description}</p>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                    <Star size={16} className="text-yellow-500" fill="currentColor" />
                                    <span className="font-medium">{restaurant.rating?.toFixed(1) || '0.0'}</span>
                                    <span className="text-gray-400">({restaurant.totalReviews || 0} reviews)</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {restaurant.cuisineTypes?.slice(0, 3).map((cuisine) => (
                                        <span key={cuisine} className="px-2 py-1 bg-primary-50 text-primary-700 rounded text-xs">
                                            {cuisine}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RestaurantManagement;
