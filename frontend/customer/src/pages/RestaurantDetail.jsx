import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchRestaurantById, fetchRestaurantReviews } from '../store/restaurantSlice';
import { fetchMenuItems } from '../store/menuSlice';
import { addToCart } from '../store/cartSlice';
import { Star, Clock, DollarSign, MapPin, Phone, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

const RestaurantDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { selectedRestaurant: restaurant, reviews, loading } = useSelector((state) => state.restaurants);
    const { items: menuItems } = useSelector((state) => state.menu);
    const { restaurant: cartRestaurant } = useSelector((state) => state.cart);
    const [selectedItem, setSelectedItem] = useState(null);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        if (id) {
            dispatch(fetchRestaurantById(id));
            dispatch(fetchRestaurantReviews(id));
            dispatch(fetchMenuItems({ restaurant: id }));
        }
    }, [id, dispatch]);

    const handleAddToCart = (menuItem) => {
        // Check if switching restaurants
        if (cartRestaurant && cartRestaurant._id !== restaurant._id) {
            if (!window.confirm(`Your cart contains items from ${cartRestaurant.name}. Do you want to clear it and add items from ${restaurant.name}?`)) {
                return;
            }
        }

        dispatch(addToCart({
            menuItem,
            quantity: 1,
            selectedVariation: null,
            selectedAddons: [],
            restaurant: {
                _id: restaurant._id,
                name: restaurant.name,
            },
        }));
        toast.success(`${menuItem.name} added to cart!`);
    };

    if (loading || !restaurant) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Restaurant Header */}
            <div className="bg-white shadow-md">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="w-full md:w-1/3">
                            <div className="h-64 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl overflow-hidden">
                                {restaurant.images && restaurant.images[0] ? (
                                    <img
                                        src={restaurant.images[0]}
                                        alt={restaurant.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <span className="text-white text-6xl font-bold">{restaurant.name[0]}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex-1">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800 mb-2">{restaurant.name}</h1>
                                    <p className="text-gray-600">{restaurant.description}</p>
                                </div>
                                <span className={`px-4 py-2 rounded-lg font-medium ${restaurant.isOpen ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {restaurant.isOpen ? 'Open Now' : 'Closed'}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Star size={20} className="text-yellow-500" fill="currentColor" />
                                    <div>
                                        <p className="font-bold">{restaurant.rating?.toFixed(1) || '0.0'}</p>
                                        <p className="text-xs text-gray-500">{restaurant.totalReviews || 0} reviews</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Clock size={20} />
                                    <div>
                                        <p className="font-bold">{restaurant.deliveryTime || '30-40 mins'}</p>
                                        <p className="text-xs text-gray-500">Delivery time</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <DollarSign size={20} />
                                    <div>
                                        <p className="font-bold">${restaurant.minimumOrder || '10'}</p>
                                        <p className="text-xs text-gray-500">Minimum order</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <DollarSign size={20} />
                                    <div>
                                        <p className="font-bold">${restaurant.deliveryFee || '2'}</p>
                                        <p className="text-xs text-gray-500">Delivery fee</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-gray-600 mb-4">
                                <MapPin size={16} />
                                <span>{restaurant.address?.street}, {restaurant.address?.city}, {restaurant.address?.postalCode}</span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {restaurant.cuisineTypes?.map((cuisine) => (
                                    <span
                                        key={cuisine}
                                        className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium"
                                    >
                                        {cuisine}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Menu */}
            <div className="container mx-auto px-4 py-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Menu</h2>
                {menuItems.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <p>No menu items available</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {menuItems.map((item) => (
                            <div key={item._id} className="bg-white rounded-xl shadow-md p-6">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${item.isVeg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {item.isVeg ? 'Veg' : 'Non-Veg'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-2xl font-bold text-primary-600">${item.basePrice}</p>
                                    <button
                                        onClick={() => handleAddToCart(item)}
                                        disabled={!restaurant.isOpen || !item.isAvailable}
                                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ShoppingCart size={18} />
                                        Add
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Reviews */}
                {reviews.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
                        <div className="space-y-4">
                            {reviews.slice(0, 5).map((review) => (
                                <div key={review._id} className="bg-white rounded-xl shadow-md p-6">
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <p className="font-semibold text-gray-800">{review.user?.name}</p>
                                            <div className="flex items-center gap-1 mt-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        size={16}
                                                        className={i < review.rating ? 'text-yellow-500' : 'text-gray-300'}
                                                        fill="currentColor"
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <span className="text-sm text-gray-500">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-gray-600">{review.comment}</p>
                                    {review.response && (
                                        <div className="mt-4 pl-4 border-l-2 border-primary-200">
                                            <p className="text-sm font-medium text-gray-700">Restaurant Response:</p>
                                            <p className="text-sm text-gray-600 mt-1">{review.response}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RestaurantDetail;
