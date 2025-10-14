import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService, type OrderWithUserResponseDto, OrderStatus } from '../services/orderService';

const Orders: React.FC = () => {
    const [orders, setOrders] = useState<OrderWithUserResponseDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setIsLoading(true);
            setError('');
            const userOrders = await orderService.getUserOrders();
            setOrders(userOrders);
        } catch (err: any) {
            setError(err.message || 'Failed to load orders');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteOrder = async (orderId: string) => {
        if (!window.confirm('Are you sure you want to delete this order?')) {
            return;
        }

        try {
            await orderService.deleteOrder(orderId);
            setOrders(orders.filter(order => order.order.orderId !== orderId));
        } catch (err: any) {
            setError(err.message || 'Failed to delete order');
        }
    };

    const getStatusBadgeClass = (status: OrderStatus) => {
        switch (status) {
            case OrderStatus.COMPLETED:
                return 'bg-success';
            case OrderStatus.CANCELLED:
            case OrderStatus.PAYMENT_FAILED:
            case OrderStatus.EXPIRED:
                return 'bg-danger';
            case OrderStatus.PAYMENT_RECEIVED:
            case OrderStatus.CONFIRMED:
                return 'bg-primary';
            case OrderStatus.PAYMENT_PENDING:
                return 'bg-warning';
            default:
                return 'bg-secondary';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>My Orders</h2>
                <Link to="/orders/create" className="btn btn-primary">
                    Create New Order
                </Link>
            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {orders.length === 0 ? (
                <div className="card">
                    <div className="card-body text-center py-5">
                        <h5 className="card-title">No orders found</h5>
                        <p className="card-text">You haven't placed any orders yet.</p>
                        <Link to="/orders/create" className="btn btn-primary">
                            Create Your First Order
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="row">
                    {orders.map((orderWithUser) => {
                        const { order, user: orderUser } = orderWithUser;
                        return (
                            <div key={order.orderId} className="col-md-6 col-lg-4 mb-4">
                                <div className="card h-100">
                                    <div className="card-header d-flex justify-content-between align-items-center">
                                        <strong>Order #{order.orderId.slice(-8)}</strong>
                                        <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                                        {order.status.replace('_', ' ')}
                                    </span>
                                    </div>
                                    <div className="card-body">
                                        <p className="card-text">
                                            <strong>Total:</strong> ${order.totalAmount.toFixed(2)}<br />
                                            <strong>Items:</strong> {order.items.length}<br />
                                            <strong>Created:</strong> {formatDate(order.createdAt)}<br />
                                            <strong>User:</strong> {orderUser.name} {orderUser.surname}
                                        </p>
                                        <div className="mb-2">
                                            <strong>Items:</strong>
                                            <ul className="list-unstyled mt-1">
                                                {order.items.map((item, index) => (
                                                    <li key={index} className="small">
                                                        Item {item.itemId.slice(-8)}: {item.quantity} x ${item.price?.toFixed(2) || '0.00'}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                    <div className="card-footer">
                                        <div className="d-flex gap-2">
                                            <Link
                                                to={`/orders/${order.orderId}`}
                                                className="btn btn-outline-primary btn-sm"
                                            >
                                                View
                                            </Link>
                                            <Link
                                                to={`/orders/${order.orderId}/edit`}
                                                className="btn btn-outline-secondary btn-sm"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteOrder(order.orderId)}
                                                className="btn btn-outline-danger btn-sm"
                                                disabled={order.status === OrderStatus.COMPLETED}
                                                title={order.status === OrderStatus.COMPLETED ? 'Cannot delete completed orders' : ''}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Orders;