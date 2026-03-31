import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability } from '../store/menuSlice';
import { fetchCategories } from '../store/categorySlice';
import { Plus, Edit2, Trash2, Power, PowerOff } from 'lucide-react';

const MenuManagement = () => {
    const dispatch = useDispatch();
    const { items: menuItems, loading } = useSelector((state) => state.menu);
    const { items: categories } = useSelector((state) => state.categories);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        category: '',
        name: '',
        description: '',
        basePrice: '',
        images: [],
        variations: [],
        addons: [],
        isVeg: true,
    });

    useEffect(() => {
        dispatch(fetchMenuItems());
        dispatch(fetchCategories());
    }, [dispatch]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = {
            ...formData,
            basePrice: parseFloat(formData.basePrice),
        };

        if (editingItem) {
            await dispatch(updateMenuItem({ id: editingItem._id, data }));
        } else {
            await dispatch(createMenuItem(data));
        }

        setShowModal(false);
        resetForm();
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            category: item.category._id,
            name: item.name,
            description: item.description || '',
            basePrice: item.basePrice,
            images: item.images || [],
            variations: item.variations || [],
            addons: item.addons || [],
            isVeg: item.isVeg,
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            await dispatch(deleteMenuItem(id));
        }
    };

    const handleToggleAvailability = async (id) => {
        await dispatch(toggleAvailability(id));
    };

    const resetForm = () => {
        setFormData({
            category: '',
            name: '',
            description: '',
            basePrice: '',
            images: [],
            variations: [],
            addons: [],
            isVeg: true,
        });
        setEditingItem(null);
    };

    const addVariation = () => {
        setFormData({
            ...formData,
            variations: [...formData.variations, { name: '', price: '' }],
        });
    };

    const addAddon = () => {
        setFormData({
            ...formData,
            addons: [...formData.addons, { name: '', price: '' }],
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Menu Management</h1>
                    <p className="text-gray-500 mt-1">Manage your food items</p>
                </div>
                <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                    <Plus size={20} />
                    Add Menu Item
                </button>
            </div>

            {loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {menuItems.map((item) => (
                        <div key={item._id} className="card hover:shadow-lg transition-shadow">
                            {item.images?.[0] && (
                                <img src={item.images[0]} alt={item.name} className="w-full h-48 object-cover rounded-lg mb-4" />
                            )}
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                                    <p className="text-sm text-gray-500">{item.category?.name}</p>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs ${item.isVeg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {item.isVeg ? 'Veg' : 'Non-Veg'}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                            <p className="text-xl font-bold text-primary-600 mb-3">${item.basePrice}</p>
                            {item.variations?.length > 0 && (
                                <div className="mb-3">
                                    <p className="text-xs font-medium text-gray-600 mb-1">Variations:</p>
                                    <div className="flex flex-wrap gap-1">
                                        {item.variations.map((v, i) => (
                                            <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">{v.name} (${v.price})</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-2 mt-4">
                                <button onClick={() => handleToggleAvailability(item._id)} className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg transition-colors ${item.isAvailable ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                                    {item.isAvailable ? <Power size={16} /> : <PowerOff size={16} />}
                                    {item.isAvailable ? 'Available' : 'Unavailable'}
                                </button>
                                <button onClick={() => handleEdit(item)} className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDelete(item._id)} className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-lg max-w-2xl w-full p-6 my-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="input-field" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                    <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required className="input-field">
                                        <option value="">Select Category</option>
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="input-field" rows="2" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Base Price</label>
                                    <input type="number" step="0.01" value={formData.basePrice} onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })} required className="input-field" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                                    <select value={formData.isVeg} onChange={(e) => setFormData({ ...formData, isVeg: e.target.value === 'true' })} className="input-field">
                                        <option value="true">Vegetarian</option>
                                        <option value="false">Non-Vegetarian</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="submit" className="flex-1 btn-primary">{editingItem ? 'Update' : 'Create'}</button>
                                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 btn-secondary">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MenuManagement;
