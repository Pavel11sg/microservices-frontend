import api from './authService';

export interface OrderItemRequestDto {
    itemId: string;
    quantity: number;
}

export interface OrderCreateWithPaymentRequestDto {
    userId: string;
    items: OrderItemRequestDto[];
    currency: string;
    paymentMethodToken: string;
}

export interface OrderUpdateRequestDto {
    status: OrderStatus;
}

export const OrderStatus = {
    CREATED: 'CREATED',
    CONFIRMED: 'CONFIRMED',
    PAYMENT_PENDING: 'PAYMENT_PENDING',
    PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
    IN_PROGRESS: 'IN_PROGRESS',
    DELIVERY: 'DELIVERY',
    COMPLETED: 'COMPLETED',
    PAYMENT_FAILED: 'PAYMENT_FAILED',
    CANCELLED: 'CANCELLED',
    EXPIRED: 'EXPIRED'
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export interface OrderItemResponseDto {
    itemId: string;
    quantity: number;
    price: number;
    total: number;
}

export interface OrderResponseDto {
    orderId: string;
    userId: string;
    status: OrderStatus;
    totalAmount: number;
    createdAt: string;
    updatedAt: string;
    items: OrderItemResponseDto[];
}

export interface CardResponseDto {
    id: string;
    lastFourDigits: string;
    expiryDate: string;
}

export interface UserResponseDto {
    id: string;
    name: string;
    surname: string;
    maskedEmail: string;
    birthDate: string;
    cards: CardResponseDto[];
}

export interface OrderWithUserResponseDto {
    user: UserResponseDto;
    order: OrderResponseDto;
}

class OrderService {
    async createOrder(orderData: OrderCreateWithPaymentRequestDto): Promise<OrderWithUserResponseDto> {
        const response = await api.post<OrderWithUserResponseDto>('/order', orderData);
        return response.data;
    }
    async updateOrder(orderId: string, updateData: OrderUpdateRequestDto): Promise<OrderWithUserResponseDto> {
        const response = await api.put<OrderWithUserResponseDto>(`/order/${orderId}`, updateData);
        return response.data;
    }

    async getOrder(orderId: string): Promise<OrderWithUserResponseDto> {
        const response = await api.get<OrderWithUserResponseDto>(`/order/${orderId}`);
        return response.data;
    }

    async getOrdersByIds(orderIds: string[]): Promise<OrderWithUserResponseDto[]> {
        if (orderIds.length === 0) return [];
        const idsParam = orderIds.join(',');
        const response = await api.get<OrderWithUserResponseDto[]>(`/order/batch/${idsParam}`);
        return response.data;
    }

    async getOrdersByStatuses(statuses: OrderStatus[]): Promise<OrderWithUserResponseDto[]> {
        if (statuses.length === 0) return [];
        const statusParam = statuses.join(',');
        const response = await api.get<OrderWithUserResponseDto[]>(`/order?status=${statusParam}`);
        return response.data;
    }

    async deleteOrder(orderId: string): Promise<void> {
        await api.delete(`/order/${orderId}`);
    }

// Helper to get all orders for current user
    async getUserOrders(): Promise<OrderWithUserResponseDto[]> {
        // Get orders with all statuses to effectively get all user orders
        const allStatuses = Object.values(OrderStatus);
        return this.getOrdersByStatuses(allStatuses);
    }
}

export const orderService = new OrderService();