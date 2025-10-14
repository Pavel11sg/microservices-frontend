import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { paymentService, type PaymentResponseDto, PaymentStatus } from '../services/paymentService';

const PaymentDetail: React.FC = () => {
    const { paymentId } = useParams<{ paymentId: string }>();
    const [payment, setPayment] = useState<PaymentResponseDto | null>(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (paymentId) {
            loadPayment();
        }
    }, [paymentId]);

    const loadPayment = async () => {
        if (!paymentId) return;

        try {
            setIsLoading(true);
            const paymentData = await paymentService.getPaymentById(paymentId);
            setPayment(paymentData);
        } catch (err: any) {
            setError(err.message || 'Failed to load payment');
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
                <Link to="/payments" className="btn btn-primary">
                    Back to Payments
                </Link>
            </div>
        );
    }

    if (!payment) {
        return (
            <div className="container">
                <div className="alert alert-warning" role="alert">
                    Payment not found
                </div>
                <Link to="/payments" className="btn btn-primary">
                    Back to Payments
                </Link>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Payment Details</h2>
                <Link to="/payments" className="btn btn-outline-primary">
                    Back to Payments
                </Link>
            </div>

            <div className="row">
                <div className="col-md-8">
                    <div className="card mb-4">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5 className="card-title mb-0">Payment Information</h5>
                            <span className={`badge ${getStatusBadgeClass(payment.status)}`}>
                {payment.status}
              </span>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <p><strong>Payment ID:</strong> {payment.id}</p>
                                    <p><strong>Amount:</strong> {formatAmount(payment.amount, payment.currency)}</p>
                                    <p><strong>Currency:</strong> {payment.currency}</p>
                                </div>
                                <div className="col-md-6">
                                    <p><strong>Date:</strong> {formatDate(payment.timestamp)}</p>
                                    <p><strong>Transaction ID:</strong> {payment.processorTransactionId || 'N/A'}</p>
                                    {payment.errorCode && (
                                        <p><strong>Error Code:</strong> {payment.errorCode}</p>
                                    )}
                                </div>
                            </div>
                            {payment.description && (
                                <div className="mt-3">
                                    <strong>Description:</strong>
                                    <p className="mt-1">{payment.description}</p>
                                </div>
                            )}
                            {payment.errorMessage && (
                                <div className="mt-3">
                                    <strong>Error Message:</strong>
                                    <p className="mt-1 text-danger">{payment.errorMessage}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card mb-4">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Related Order</h5>
                        </div>
                        <div className="card-body">
                            <p><strong>Order ID:</strong> {payment.orderId}</p>
                            <p><strong>User ID:</strong> {payment.userId}</p>
                            <div className="d-grid gap-2 mt-3">
                                <Link
                                    to={`/orders/${payment.orderId}`}
                                    className="btn btn-primary"
                                >
                                    View Order
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentDetail;