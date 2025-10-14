import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService, type OrderItemRequestDto } from '../services/orderService';

const CreateOrder: React.FC = () => {
    const [formData, setFormData] = useState({
        currency: 'USD',
        paymentMethodToken: ''
    });
    const [items, setItems] = useState<OrderItemRequestDto[]>([
        { itemId: '', quantity: 1 }
    ]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleItemChange = (index: number, field: keyof OrderItemRequestDto, value: string) => {
        const newItems = [...items];
        if (field === 'quantity') {
            newItems[index][field] = parseInt(value) || 1;
        } else {
            newItems[index][field] = value;
        }
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, { itemId: '', quantity: 1 }]);
    };

    const removeItem = (index: number) => {
        if (items.length > 1) {
            const newItems = items.filter((_, i) => i !== index);
            setItems(newItems);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!user) {
            setError('User not authenticated');
            return;
        }

        if (items.some(item => !item.itemId || item.quantity < 1)) {
            setError('All items must have a valid ID and quantity');
            return;
        }

        if (!formData.paymentMethodToken) {
            setError('Payment method token is required');
            return;
        }

        setIsLoading(true);

        try {
            const orderData = {
                userId: user.id,
                items: items,
                currency: formData.currency,
                paymentMethodToken: formData.paymentMethodToken
            };

            await orderService.createOrder(orderData);
            navigate('/orders');
        } catch (err: any) {
            setError(err.message || 'Failed to create order');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title mb-0">Create New Order</h2>
                        </div>
                        <div className="card-body">
                            {error && (
                                <div className="alert alert-danger" role="alert">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="currency" className="form-label">Currency</label>
                                    <select
                                        className="form-select"
                                        id="currency"
                                        value={formData.currency}
                                        onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                                        disabled={isLoading}
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="paymentMethodToken" className="form-label">Payment Method Token *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="paymentMethodToken"
                                        value={formData.paymentMethodToken}
                                        onChange={(e) => setFormData(prev => ({ ...prev, paymentMethodToken: e.target.value }))}
                                        required
                                        disabled={isLoading}
                                        placeholder="Enter payment method token"
                                    />
                                    <div className="form-text">
                                        This is a required field for payment processing.
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <label className="form-label">Order Items *</label>
                                        <button
                                            type="button"
                                            className="btn btn-outline-primary btn-sm"
                                            onClick={addItem}
                                            disabled={isLoading}
                                        >
                                            Add Item
                                        </button>
                                    </div>

                                    {items.map((item, index) => (
                                        <div key={index} className="row mb-2 align-items-center">
                                            <div className="col-md-6">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Item ID"
                                                    value={item.itemId}
                                                    onChange={(e) => handleItemChange(index, 'itemId', e.target.value)}
                                                    required
                                                    disabled={isLoading}
                                                />
                                            </div>
                                            <div className="col-md-3">
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    placeholder="Quantity"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                    required
                                                    disabled={isLoading}
                                                />
                                            </div>
                                            <div className="col-md-3">
                                                {items.length > 1 && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() => removeItem(index)}
                                                        disabled={isLoading}
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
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
                                                Creating Order...
                                            </>
                                        ) : (
                                            'Create Order'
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

export default CreateOrder;