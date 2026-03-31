import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCategories, fetchMenuItems, setSelectedCategory } from '../store/menuSlice';
import { addToCart } from '../store/cartSlice';
import { Plus, Leaf, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const Home = () => {
    const dispatch = useDispatch();
    const { categories, items, selectedCategory, loading } = useSelector((state) => state.menu);
    const [selectedItem, setSelectedItem] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariation, setSelectedVariation] = useState(null);
    const [selectedAddons, setSelectedAddons] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        dispatch(fetchCategories());
        dispatch(fetchMenuItems());
    }, [dispatch]);

    const handleCategoryClick = (categoryId) => {
        dispatch(setSelectedCategory(categoryId));
        dispatch(fetchMenuItems(categoryId));
    };

    const handleAddToCart = () => {
        if (selectedItem) {
            dispatch(addToCart({
                menuItem: selectedItem,
                quantity,
                selectedVariation,
                selectedAddons,
            }));
            toast.success('Added to cart!');
            setSelectedItem(null);
            setQuantity(1);
            setSelectedVariation(null);
            setSelectedAddons([]);
        }
    };

    const toggleAddon = (addon) => {
        setSelectedAddons(prev =>
            prev.find(a => a.name === addon.name)
                ? prev.filter(a => a.name !== addon.name)
                : [...prev, addon]
        );
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Delicious Food, Delivered Fast</h1>
                    <p className="text-xl mb-8">Order your favorite meals from the comfort of your home</p>
                    <div className="max-w-2xl">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search for food..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-lg text-gray-800 focus:ring-2 focus:ring-white outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Categories */}
            <div className="bg-white shadow-sm sticky top-16 z-40">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        <button
                            onClick={() => handleCategoryClick(null)}
                            className={`px-6 py-2 rounded-full whitespace-nowrap transition-colors ${!selectedCategory
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All Items
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category._id}
                                onClick={() => handleCategoryClick(category._id)}
                                className={`px-6 py-2 rounded-full whitespace-nowrap transition-colors ${selectedCategory === category._id
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Menu Items */}
            <div className="container mx-auto px-4 py-8">
                {loading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredItems.map((item) => (
                            <div key={item._id} className="card overflow-hidden">
                                {item.images?.[0] && (
                                    <img src={item.images[0]} alt={item.name} className="w-full h-48 object-cover" />
                                )}
                                <div className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                                        {item.isVeg && <Leaf size={18} className="text-green-600" />}
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-2xl font-bold text-primary-600">${item.basePrice}</span>
                                        <button
                                            onClick={() => setSelectedItem(item)}
                                            className="btn-primary flex items-center gap-2 py-2 px-4"
                                        >
                                            <Plus size={18} />
                                            Add
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filteredItems.length === 0 && !loading && (
                    <div className="text-center py-12 text-gray-500">
                        <p className="text-xl">No items found</p>
                    </div>
                )}
            </div>

            {/* Item Detail Modal */}
            {selectedItem && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-lg max-w-2xl w-full my-8">
                        {selectedItem.images?.[0] && (
                            <img src={selectedItem.images[0]} alt={selectedItem.name} className="w-full h-64 object-cover rounded-t-lg" />
                        )}
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedItem.name}</h2>
                            <p className="text-gray-600 mb-4">{selectedItem.description}</p>

                            {selectedItem.variations && selectedItem.variations.length > 0 && (
                                <div className="mb-4">
                                    <h3 className="font-semibold text-gray-800 mb-2">Size</h3>
                                    <div className="flex gap-3">
                                        {selectedItem.variations.map((variation, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedVariation(variation)}
                                                className={`px-4 py-2 rounded-lg border-2 transition-colors ${selectedVariation?.name === variation.name
                                                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                                                        : 'border-gray-300 hover:border-gray-400'
                                                    }`}
                                            >
                                                {variation.name} (${variation.price})
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedItem.addons && selectedItem.addons.length > 0 && (
                                <div className="mb-4">
                                    <h3 className="font-semibold text-gray-800 mb-2">Add-ons</h3>
                                    <div className="space-y-2">
                                        {selectedItem.addons.map((addon, idx) => (
                                            <label key={idx} className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedAddons.some(a => a.name === addon.name)}
                                                    onChange={() => toggleAddon(addon)}
                                                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                                                />
                                                <span className="text-gray-700">{addon.name} (+${addon.price})</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mb-6">
                                <h3 className="font-semibold text-gray-800 mb-2">Quantity</h3>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold"
                                    >
                                        -
                                    </button>
                                    <span className="text-xl font-semibold">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={handleAddToCart} className="flex-1 btn-primary">
                                    Add to Cart
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedItem(null);
                                        setQuantity(1);
                                        setSelectedVariation(null);
                                        setSelectedAddons([]);
                                    }}
                                    className="flex-1 btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
