import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability } from '../store/menuSlice';
import { Plus, Edit, Trash2, Power } from 'lucide-react';
import toast from 'react-hot-toast';

const MenuManagement = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { items, loading } = useSelector((state) => state.menu);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        basePrice: '',
        category: '',
        isVeg: true,
    });

    useEffect(() => {
        if (user?.restaurant) {
            dispatch(fetchMenuItems(user.restaurant));
        }
    }, [user, dispatch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = {
            ...formData,
            restaurant: user.restaurant,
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
            name: item.name,
            description: item.description,
            basePrice: item.basePrice,
            category: item.category?._id || '',
            isVeg: item.isVeg,
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            await dispatch(deleteMenuItem(id));
        }
    };

    const handleToggle = async (id) => {
        await dispatch(toggleAvailability(id));
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            basePrice: '',
            category: '',
            isVeg: true,
        });
        setEditingItem(null);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Menu Management</h1>
                <button
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Item
                </button>
            </div>

            {loading ? (
                <div className="text-center py-12">Loading...</div>
            ) : items.length === 0 ? (
                <div className="card p-8 text-center text-gray-500">
                    <p>No menu items yet. Add your first item!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                        <div key={item._id} className="card p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                                    <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                                </div>
                                <span className={`badge ${item.isVeg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {item.isVeg ? 'Veg' : 'Non-Veg'}
                                </span>
                            </div>

                            <p className="text-2xl font-bold text-primary-600 mb-4">${item.basePrice}</p>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleToggle(item._id)}
                                    className={`flex-1 py-2 rounded-lg transition-colors ${item.isAvailable
                                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    <Power size={16} className="inline mr-1" />
                                    {item.isAvailable ? 'Available' : 'Unavailable'}
                                </button>
                                <button
                                    onClick={() => handleEdit(item)}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                >
                                    <Edit size={20} />
                                </button>
                                <button
                                    onClick={() => handleDelete(item._id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-4">{editingItem ? 'Edit' : 'Add'} Menu Item</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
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
                                    rows={3}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.basePrice}
                                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                                    required
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={formData.isVeg}
                                        onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm font-medium text-gray-700">Vegetarian</span>
                                </label>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="submit" className="flex-1 btn-primary">
                                    {editingItem ? 'Update' : 'Create'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setShowModal(false); resetForm(); }}
                                    className="flex-1 btn-secondary"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MenuManagement;
