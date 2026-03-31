import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MenuManagement from './pages/MenuManagement';
import Orders from './pages/Orders';
import RestaurantProfile from './pages/RestaurantProfile';
import socketService from './services/socket';
import { addNewOrder, updateOrder } from './store/orderSlice';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useSelector((state) => state.auth);
    return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    useEffect(() => {
        if (isAuthenticated && user && user.restaurant) {
            socketService.connect(user._id, user.restaurant);

            // Listen for new orders
            socketService.on('newOrder', (order) => {
                dispatch(addNewOrder(order));
            });

            // Listen for order updates
            socketService.on('orderUpdated', (order) => {
                dispatch(updateOrder(order));
            });

            return () => {
                socketService.off('newOrder');
                socketService.off('orderUpdated');
                socketService.disconnect();
            };
        }
    }, [isAuthenticated, user, dispatch]);

    return (
        <div className="min-h-screen flex flex-col">
            {isAuthenticated && <Navbar />}
            <main className="flex-1">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/menu"
                        element={
                            <ProtectedRoute>
                                <MenuManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/orders"
                        element={
                            <ProtectedRoute>
                                <Orders />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <RestaurantProfile />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
