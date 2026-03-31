import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchOrderById } from '../store/orderSlice';
import { CheckCircle, Clock, Package, Truck, MapPin } from 'lucide-react';

const OrderTracking = () => {
    const { orderId } = useParams();
    const dispatch = useDispatch();
    const { currentOrder } = useSelector((state) => state.orders);

    useEffect(() => {
        if (orderId) {
            dispatch(fetchOrderById(orderId));
        }
    }, [orderId, dispatch]);

    if (!currentOrder) {
        return (
            <div className="container mx-auto px-4 py-16">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

    const statusSteps = [
        { status: 'Pending', icon: Clock, label: 'Order Placed' },
        { status: 'Accepted', icon: CheckCircle, label: 'Accepted' },
        { status: 'Preparing', icon: Package, label: 'Preparing' },
        { status: 'Picked', icon: Truck, label: 'Out for Delivery' },
        { status: 'Delivered', icon: CheckCircle, label: 'Delivered' },
    ];

    const currentStepIndex = statusSteps.findIndex(step => step.status === currentOrder.status);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Track Your Order</h1>
                <p className="text-gray-600 mb-8">Order #{currentOrder._id.slice(-6)}</p>

                {/* Status Timeline */}
                <div className="card p-8 mb-8">
                    <div className="relative">
                        <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200">
                            <div
                                className="h-full bg-primary-600 transition-all duration-500"
                                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
                            />
                        </div>

                        <div className="relative flex justify-between">
                            {statusSteps.map((step, index) => {
                                const Icon = step.icon;
                                const isCompleted = index <= currentStepIndex;
                                const isCurrent = index === currentStepIndex;

                                return (
                                    <div key={step.status} className="flex flex-col items-center">
                                        <div
                                            className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 transition-all ${isCompleted
                                                    ? 'bg-primary-600 text-white'
                                                    : 'bg-gray-200 text-gray-400'
                                                } ${isCurrent ? 'ring-4 ring-primary-200' : ''}`}
                                        >
                                            <Icon size={28} />
                                        </div>
                                        <p className={`text-sm font-medium text-center ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                                            {step.label}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Order Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Items</h2>
                        <div className="space-y-3">
                            {currentOrder.items?.map((item, index) => (
                                <div key={index} className="flex justify-between">
                                    <span className="text-gray-600">
                                        {item.menuItem?.name} x {item.quantity}
                                    </span>
                                    <span className="font-medium">${item.itemTotal}</span>
                                </div>
                            ))}
                            <div className="border-t pt-3 flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span className="text-primary-600">${currentOrder.totalAmount}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <MapPin size={24} className="text-primary-600" />
                            Delivery Address
                        </h2>
                        <p className="text-gray-600">{currentOrder.deliveryAddress}</p>

                        {currentOrder.rider && (
                            <div className="mt-6 pt-6 border-t">
                                <h3 className="font-semibold text-gray-800 mb-2">Delivery Partner</h3>
                                <p className="text-gray-600">{currentOrder.rider.name}</p>
                                <p className="text-sm text-gray-500">{currentOrder.rider.phone}</p>
                            </div>
                        )}
                    </div>
                </div>

                {currentOrder.status === 'Delivered' && (
                    <div className="mt-8 card p-6 bg-green-50 border-2 border-green-200">
                        <div className="flex items-center gap-3">
                            <CheckCircle size={32} className="text-green-600" />
                            <div>
                                <h3 className="text-lg font-semibold text-green-800">Order Delivered!</h3>
                                <p className="text-green-600">Thank you for ordering with us. Enjoy your meal!</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderTracking;
