import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchRestaurantProfile, updateRestaurant } from '../store/restaurantSlice';
import { Store } from 'lucide-react';

const RestaurantProfile = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { profile, loading } = useSelector((state) => state.restaurant);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        deliveryTime: '',
        minimumOrder: '',
        deliveryFee: '',
    });

    useEffect(() => {
        if (user?.restaurant) {
            dispatch(fetchRestaurantProfile(user.restaurant));
        }
    }, [user, dispatch]);

    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name || '',
                description: profile.description || '',
                deliveryTime: profile.deliveryTime || '',
                minimumOrder: profile.minimumOrder || '',
                deliveryFee: profile.deliveryFee || '',
            });
        }
    }, [profile]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = {
            ...formData,
            minimumOrder: parseFloat(formData.minimumOrder),
            deliveryFee: parseFloat(formData.deliveryFee),
        };
        await dispatch(updateRestaurant({ id: user.restaurant, data }));
    };

    if (loading || !profile) {
        return (
            <div className="container mx-auto px-4 py-16">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Restaurant Profile</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Info */}
                <div className="lg:col-span-2">
                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Restaurant Information</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Restaurant Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={4}
                                    className="input-field"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Time</label>
                                    <input
                                        type="text"
                                        value={formData.deliveryTime}
                                        onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                                        placeholder="30-40 mins"
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Order</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.minimumOrder}
                                        onChange={(e) => setFormData({ ...formData, minimumOrder: e.target.value })}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Fee</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.deliveryFee}
                                        onChange={(e) => setFormData({ ...formData, deliveryFee: e.target.value })}
                                        className="input-field"
                                    />
                                </div>
                            </div>
                            <button type="submit" className="btn-primary">
                                Update Profile
                            </button>
                        </form>
                    </div>
                </div>

                {/* Stats */}
                <div className="lg:col-span-1">
                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Statistics</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Rating</p>
                                <p className="text-2xl font-bold text-yellow-600">
                                    ⭐ {profile.rating?.toFixed(1) || '0.0'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Reviews</p>
                                <p className="text-2xl font-bold text-gray-800">{profile.totalReviews || 0}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Status</p>
                                <p className={`text-lg font-semibold ${profile.isApproved ? 'text-green-600' : 'text-orange-600'}`}>
                                    {profile.isApproved ? 'Approved' : 'Pending Approval'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Address</p>
                                <p className="text-sm text-gray-800">
                                    {profile.address?.street}, {profile.address?.city}, {profile.address?.postalCode}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Cuisine Types</p>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {profile.cuisineTypes?.map((cuisine) => (
                                        <span key={cuisine} className="badge bg-primary-100 text-primary-700">
                                            {cuisine}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantProfile;
