import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { orderService, OrderStatus } from '../services/orderService';

const OrderDetail: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [orderData, setOrderData] = useState<any>(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    useEffect(() => {
        loadOrder();
    }, [orderId]);

    const loadOrder = async () => {
        if (!orderId) return;

        try {
            setIsLoading(true);
            const data = await orderService.getOrder(orderId);
            setOrderData(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load order');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!orderId || !orderData) return;

        if (!window.confirm('Are you sure you want to delete this order?')) {
            return;
        }

        try {
            await orderService.deleteOrder(orderId);
            navigate('/orders');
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
        return new Date(dateString).toLocaleString();
    };

    if (isLoading) {
        return (
            <div className="container">
                <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container">
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
                <Link to="/orders" className="btn btn-primary">
                    Back to Orders
                </Link>
            </div>
        );
    }

    if (!orderData) {
        return (
            <div className="container">
                <div className="alert alert-warning" role="alert">
                    Order not found
                </div>
                <Link to="/orders" className="btn btn-primary">
                    Back to Orders
                </Link>
            </div>
        );
    }

    const { order, user: orderUser } = orderData;

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Order Details</h2>
                <Link to="/orders" className="btn btn-outline-primary">
                    Back to Orders
                </Link>
            </div>

            <div className="row">
                <div className="col-md-8">
                    <div className="card mb-4">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5 className="card-title mb-0">Order Information</h5>
                            <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                            {order.status.replace('_', ' ')}
                        </span>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Order ID:</strong> {order.orderId}</p>
                                    <p><strong>Total Amount:</strong> ${order.totalAmount.toFixed(2)}</p>
                                    <p><strong>Currency:</strong> {order.currency || 'USD'}</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Created:</strong> {formatDate(order.createdAt)}</p>
                                    <p><strong>Last Updated:</strong> {formatDate(order.updatedAt)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card mb-4">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Order Items</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-striped">
                                    <thead>
                                    <tr>
                                        <th>Item ID</th>
                                        <th>Quantity</th>
                                        <th>Price</th>
                                        <th>Total</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {order.items.map((item: any, index: number) => (
                                        <tr key={index}>
                                            <td>{item.itemId}</td>
                                            <td>{item.quantity}</td>
                                            <td>${item.price?.toFixed(2) || '0.00'}</td>
                                            <td>${item.total?.toFixed(2) || '0.00'}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card mb-4">
                        <div className="card-header">
                            <h5 className="card-title mb-0">User Information</h5>
                        </div>
                        <div className="card-body">
                            <p><strong>Name:</strong> {orderUser.name} {orderUser.surname}</p>
                            <p><strong>Email:</strong> {orderUser.maskedEmail}</p>
                            <p><strong>Birth Date:</strong> {orderUser.birthDate}</p>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Actions</h5>
                        </div>
                        <div className="card-body">
                            <div className="d-grid gap-2">
                                <Link
                                    to={`/orders/${order.orderId}/edit`}
                                    className="btn btn-primary"
                                >
                                    Edit Order Status
                                </Link>
                                <button
                                    onClick={handleDelete}
                                    className="btn btn-danger"
                                    disabled={order.status === OrderStatus.COMPLETED}
                                    title={order.status === OrderStatus.COMPLETED ? 'Cannot delete completed orders' : ''}
                                >
                                    Delete Order
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetail;