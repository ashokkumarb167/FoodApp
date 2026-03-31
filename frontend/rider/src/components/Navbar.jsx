import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Bike, Package, DollarSign, User, LogOut } from 'lucide-react';
import { logout } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <Bike className="text-primary-600" size={32} />
                        <span className="text-2xl font-bold text-gray-800">Rider App</span>
                    </Link>

                    <div className="flex items-center gap-4">
                        <Link
                            to="/"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <Package size={20} />
                            <span className="hidden md:inline">Orders</span>
                        </Link>

                        <Link
                            to="/earnings"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <DollarSign size={20} />
                            <span className="hidden md:inline">Earnings</span>
                        </Link>

                        <Link
                            to="/profile"
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 transition-colors"
                        >
                            <User size={20} />
                            <span className="hidden md:inline">Profile</span>
                        </Link>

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
