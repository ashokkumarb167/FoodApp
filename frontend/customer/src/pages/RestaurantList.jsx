import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchRestaurants } from '../store/restaurantSlice';
import { Search, Star, Clock, DollarSign, MapPin } from 'lucide-react';

const RestaurantList = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items: restaurants, loading } = useSelector((state) => state.restaurants);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCuisine, setSelectedCuisine] = useState('');

    useEffect(() => {
        dispatch(fetchRestaurants({ search: searchTerm, cuisine: selectedCuisine }));
    }, [dispatch, searchTerm, selectedCuisine]);

    const cuisineTypes = ['All', 'Italian', 'Chinese', 'Indian', 'Mexican', 'Thai', 'Japanese', 'American', 'Mediterranean'];

    const filteredRestaurants = restaurants.filter(r => r.isApproved && r.isActive);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-primary-600 text-white py-12">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl font-bold mb-4">Discover Restaurants</h1>
                    <p className="text-primary-100">Order from the best restaurants in your area</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Search and Filters */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row gap-4 mb-6">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search restaurants..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    {/* Cuisine Filter */}
                    <div className="flex flex-wrap gap-2">
                        {cuisineTypes.map((cuisine) => (
                            <button
                                key={cuisine}
                                onClick={() => setSelectedCuisine(cuisine === 'All' ? '' : cuisine)}
                                className={`px-4 py-2 rounded-lg transition-colors ${(cuisine === 'All' && !selectedCuisine) || selectedCuisine === cuisine
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-white text-gray-700 border border-gray-300 hover:border-primary-600'
                                    }`}
                            >
                                {cuisine}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Restaurant Grid */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : filteredRestaurants.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No restaurants found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredRestaurants.map((restaurant) => (
                            <div
                                key={restaurant._id}
                                onClick={() => navigate(`/restaurant/${restaurant._id}`)}
                                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer overflow-hidden"
                            >
                                <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 relative">
                                    {restaurant.images && restaurant.images[0] ? (
                                        <img
                                            src={restaurant.images[0]}
                                            alt={restaurant.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center h-full">
                                            <span className="text-white text-4xl font-bold">{restaurant.name[0]}</span>
                                        </div>
                                    )}
                                    {!restaurant.isOpen && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                            <span className="text-white font-bold text-xl">Closed</span>
                                        </div>
                                    )}
                                </div>

                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">{restaurant.name}</h3>
                                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{restaurant.description}</p>

                                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Star size={16} className="text-yellow-500" fill="currentColor" />
                                            <span className="font-medium">{restaurant.rating?.toFixed(1) || '0.0'}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock size={16} />
                                            <span>{restaurant.deliveryTime || '30-40 mins'}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <DollarSign size={16} />
                                            <span>${restaurant.minimumOrder || '10'} min</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                                        <MapPin size={14} />
                                        <span>{restaurant.address?.city}</span>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {restaurant.cuisineTypes?.slice(0, 3).map((cuisine) => (
                                            <span
                                                key={cuisine}
                                                className="px-2 py-1 bg-primary-50 text-primary-700 rounded text-xs font-medium"
                                            >
                                                {cuisine}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RestaurantList;
