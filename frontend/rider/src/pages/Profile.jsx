import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchRiderProfile, updateAvailability } from '../store/profileSlice';
import { User, Phone, Mail, Bike, Star } from 'lucide-react';

const Profile = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { data: profile, loading } = useSelector((state) => state.profile);
    const [isAvailable, setIsAvailable] = useState(false);

    useEffect(() => {
        if (user) {
            dispatch(fetchRiderProfile(user._id));
        }
    }, [user, dispatch]);

    useEffect(() => {
        if (profile) {
            setIsAvailable(profile.isAvailable || false);
        }
    }, [profile]);

    const handleToggleAvailability = async () => {
        const newStatus = !isAvailable;
        setIsAvailable(newStatus);
        await dispatch(updateAvailability({ riderId: user._id, isAvailable: newStatus }));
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
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Profile</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Personal Information</h2>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <User size={20} className="text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-500">Name</p>
                                    <p className="font-medium text-gray-800">{user?.name}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail size={20} className="text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-500">Email</p>
                                    <p className="font-medium text-gray-800">{user?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone size={20} className="text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-500">Phone</p>
                                    <p className="font-medium text-gray-800">{user?.phone}</p>
                                </div>
                            </div>
                            {profile.vehicleType && (
                                <div className="flex items-center gap-3">
                                    <Bike size={20} className="text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">Vehicle</p>
                                        <p className="font-medium text-gray-800">
                                            {profile.vehicleType} - {profile.vehicleNumber}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Statistics</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Total Deliveries</p>
                                <p className="text-2xl font-bold text-gray-800">{profile.totalDeliveries || 0}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Earnings</p>
                                <p className="text-2xl font-bold text-green-600">
                                    ${profile.totalEarnings?.toFixed(2) || '0.00'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Rating</p>
                                <p className="text-2xl font-bold text-yellow-600 flex items-center gap-1">
                                    <Star size={24} fill="currentColor" />
                                    {profile.rating?.toFixed(1) || '5.0'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Availability Toggle */}
                <div className="lg:col-span-1">
                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Availability Status</h2>
                        <div className="text-center py-6">
                            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${isAvailable ? 'bg-green-100' : 'bg-gray-100'
                                }`}>
                                <Bike size={48} className={isAvailable ? 'text-green-600' : 'text-gray-400'} />
                            </div>
                            <p className={`text-2xl font-bold mb-2 ${isAvailable ? 'text-green-600' : 'text-gray-600'}`}>
                                {isAvailable ? 'Available' : 'Unavailable'}
                            </p>
                            <p className="text-sm text-gray-500 mb-6">
                                {isAvailable
                                    ? 'You are currently accepting orders'
                                    : 'You are not accepting orders'}
                            </p>
                            <button
                                onClick={handleToggleAvailability}
                                className={`w-full py-3 rounded-lg font-medium transition-colors ${isAvailable
                                        ? 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                                        : 'bg-green-600 hover:bg-green-700 text-white'
                                    }`}
                            >
                                {isAvailable ? 'Go Offline' : 'Go Online'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
