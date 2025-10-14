import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService, OrderStatus } from '../services/orderService';

const EditOrder: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [status, setStatus] = useState<OrderStatus>(OrderStatus.CREATED);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingOrder, setIsLoadingOrder] = useState(true);
    const navigate = useNavigate();
    useEffect(() => {
        loadOrder();
    }, [orderId]);

    const loadOrder = async () => {
        if (!orderId) return;

        try {
            setIsLoadingOrder(true);
            const orderData = await orderService.getOrder(orderId);
            setStatus(orderData.order.status);
        } catch (err: any) {
            setError(err.message || 'Failed to load order');
        } finally {
            setIsLoadingOrder(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!orderId) return;

        setIsLoading(true);
        setError('');

        try {
            await orderService.updateOrder(orderId, { status });
            navigate('/orders');
        } catch (err: any) {
            setError(err.message || 'Failed to update order');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoadingOrder) {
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

    return (
        <div className="container">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title mb-0">Update Order Status</h2>
                        </div>
                        <div className="card-body">
                            {error && (
                                <div className="alert alert-danger" role="alert">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="status" className="form-label">Order Status</label>
                                    <select
                                        className="form-select"
                                        id="status"
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as OrderStatus)}
                                        disabled={isLoading}
                                    >
                                        {Object.values(OrderStatus).map(statusValue => (
                                            <option key={statusValue} value={statusValue}>
                                                {statusValue.replace('_', ' ')}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="d-flex gap-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                Updating...
                                            </>
                                        ) : (
                                            'Update Order'
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => navigate('/orders')}
                                        disabled={isLoading}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditOrder;