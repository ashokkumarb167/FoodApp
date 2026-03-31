import { Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import RestaurantList from './pages/RestaurantList';
import RestaurantDetail from './pages/RestaurantDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import OrderHistory from './pages/OrderHistory';
import socketService from './services/socket';
import { updateOrderStatus } from './store/orderSlice';
import { useDispatch } from 'react-redux';

function App() {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    useEffect(() => {
        if (isAuthenticated && user) {
            socketService.connect(user._id);

            // Listen for order status updates
            socketService.on('orderStatusUpdated', (order) => {
                dispatch(updateOrderStatus(order));
            });

            return () => {
                socketService.off('orderStatusUpdated');
                socketService.disconnect();
            };
        }
    }, [isAuthenticated, user, dispatch]);

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
                <Routes>
                    <Route path="/" element={<RestaurantList />} />
                    <Route path="/restaurant/:id" element={<RestaurantDetail />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
                    <Route path="/orders" element={<OrderHistory />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
