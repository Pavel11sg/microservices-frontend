import api from './authService';

export interface PaymentResponseDto {
    id: string;
    orderId: string;
    userId: string;
    status: PaymentStatus;
    timestamp: string;
    amount: number;
    currency: string;
    description: string;
    processorTransactionId: string;
    errorCode: string;
    errorMessage: string;
}

export const PaymentStatus = {
    CREATED: 'CREATED',
    PENDING: 'PENDING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
    CANCELLED: 'CANCELLED',
    REFUNDED: 'REFUNDED'
} as const;

export type PaymentStatus = typeof PaymentStatus[keyof typeof PaymentStatus];

class PaymentService {
    async getUserPayments(userId: string): Promise<PaymentResponseDto[]> {
        const response = await api.get<PaymentResponseDto[]>(`/payment/user/${userId}`);
        return response.data;
    }

    async getPaymentById(paymentId: string): Promise<PaymentResponseDto> {
        const response = await api.get<PaymentResponseDto>(`/payment/${paymentId}`);
        return response.data;
    }

    async getPaymentsByOrderId(orderId: string): Promise<PaymentResponseDto[]> {
        const response = await api.get<PaymentResponseDto[]>(`/payment/order/${orderId}`);
        return response.data;
    }
}

export const paymentService = new PaymentService();