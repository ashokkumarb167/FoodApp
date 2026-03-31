import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Earnings from './pages/Earnings';
import Profile from './pages/Profile';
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
        if (isAuthenticated && user) {
            socketService.connect(user._id);

            // Listen for new order assignments
            socketService.on('orderAssigned', (order) => {
                dispatch(addNewOrder(order));
            });

            // Listen for order updates
            socketService.on('orderUpdated', (order) => {
                dispatch(updateOrder(order));
            });

            return () => {
                socketService.off('orderAssigned');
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
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/earnings"
                        element={
                            <ProtectedRoute>
                                <Earnings />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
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
