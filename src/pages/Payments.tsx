import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { paymentService, type PaymentResponseDto, PaymentStatus } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

const Payments: React.FC = () => {
    const [payments, setPayments] = useState<PaymentResponseDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        loadPayments();
    }, []);

    const loadPayments = async () => {
        if (!user) return;

        try {
            setIsLoading(true);
            setError('');
            const userPayments = await paymentService.getUserPayments(user.id);
            setPayments(userPayments);
        } catch (err: any) {
            setError(err.message || 'Failed to load payments');
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusBadgeClass = (status: PaymentStatus) => {
        switch (status) {
            case PaymentStatus.COMPLETED:
                return 'bg-success';
            case PaymentStatus.FAILED:
            case PaymentStatus.CANCELLED:
                return 'bg-danger';
            case PaymentStatus.PENDING:
                return 'bg-warning';
            case PaymentStatus.REFUNDED:
                return 'bg-info';
            default:
                return 'bg-secondary';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
        }).format(amount);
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
                <h2>My Payments</h2>
                <button
                    className="btn btn-outline-primary"
                    onClick={loadPayments}
                    disabled={isLoading}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {payments.length === 0 ? (
                <div className="card">
                    <div className="card-body text-center py-5">
                        <h5 className="card-title">No payments found</h5>
                        <p className="card-text">You haven't made any payments yet.</p>
                        <Link to="/orders" className="btn btn-primary">
                            View Orders
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="card">
                    <div className="card-header">
                        <h5 className="card-title mb-0">Payment History</h5>
                    </div>
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-striped table-hover mb-0">
                                <thead className="table-light">
                                <tr>
                                    <th>Payment ID</th>
                                    <th>Order ID</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Transaction ID</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td className="font-monospace small">{payment.id.slice(-8)}</td>
                                        <td className="font-monospace small">
                                            <Link to={`/orders/${payment.orderId}`}>
                                                {payment.orderId.slice(-8)}
                                            </Link>
                                        </td>
                                        <td className="fw-semibold">
                                            {formatAmount(payment.amount, payment.currency)}
                                        </td>
                                        <td>
                        <span className={`badge ${getStatusBadgeClass(payment.status)}`}>
                          {payment.status}
                        </span>
                                        </td>
                                        <td className="small">{formatDate(payment.timestamp)}</td>
                                        <td className="font-monospace small">
                                            {payment.processorTransactionId?.slice(-8) || 'N/A'}
                                        </td>
                                        <td>
                                            <Link
                                                to={`/orders/${payment.orderId}`}
                                                className="btn btn-outline-primary btn-sm"
                                            >
                                                View Order
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payments;