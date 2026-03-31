import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Store, Menu, Package, Settings, LogOut, Power } from 'lucide-react';
import { logout } from '../store/authSlice';
import { toggleRestaurantStatus } from '../store/restaurantSlice';

const Navbar = () => {
    const { user } = useSelector((state) => state.auth);
    const { profile } = useSelector((state) => state.restaurant);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const handleToggleStatus = () => {
        if (user?.restaurant) {
            dispatch(toggleRestaurantStatus(user.restaurant));
        }
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <Store className="text-primary-600" size={32} />
                        <span className="text-2xl font-bold text-gray-800">Restaurant Dashboard</span>
                    </Link>

                    <div className="flex items-center gap-4">
                        <Link
                            to="/"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <Package size={20} />
                            <span className="hidden md:inline">Dashboard</span>
                        </Link>

                        <Link
                            to="/menu"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <Menu size={20} />
                            <span className="hidden md:inline">Menu</span>
                        </Link>

                        <Link
                            to="/orders"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <Package size={20} />
                            <span className="hidden md:inline">Orders</span>
                        </Link>

                        <Link
                            to="/profile"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <Settings size={20} />
                            <span className="hidden md:inline">Profile</span>
                        </Link>

                        <button
                            onClick={handleToggleStatus}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${profile?.isOpen
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            title={profile?.isOpen ? 'Close Restaurant' : 'Open Restaurant'}
                        >
                            <Power size={20} />
                            <span className="hidden md:inline">{profile?.isOpen ? 'Open' : 'Closed'}</span>
                        </button>

                        <button
                            onClick={handleLogout}
                            className="p-2 text-gray-700 hover:text-red-600 transition-colors"
                            title="Logout"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
