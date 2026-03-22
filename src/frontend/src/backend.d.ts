import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface OrderItem {
    unit: Unit;
    productId: bigint;
    productName: string;
    quantity: bigint;
    unitPrice: bigint;
}
export interface Order {
    id: bigint;
    customerName: string;
    status: OrderStatus;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    customerPhone: string;
    city: string;
    createdAt: bigint;
    deliveryNotes: string;
    updatedAt: bigint;
    state: string;
    totalAmount: bigint;
    notes: string;
    customerId?: Principal;
    items: Array<OrderItem>;
    pincode: string;
    customerEmail?: string;
}
export interface UserProfile {
    name: string;
}
export interface Product {
    id: bigint;
    minOrderQuantity: bigint;
    specifications: string;
    nameEn: string;
    nameHi: string;
    descriptionEn: string;
    descriptionHi: string;
    form: ProductForm;
    availableQuantity: bigint;
    unit: Unit;
    pricePerUnit: bigint;
    metalType: MetalType;
    isActive: boolean;
    imageUrl: string;
    grade: string;
}
export enum MetalType {
    aluminum = "aluminum",
    stainless_steel = "stainless_steel",
    iron = "iron",
    lead = "lead",
    zinc = "zinc",
    steel = "steel",
    brass = "brass",
    copper = "copper"
}
export enum OrderStatus {
    shipped = "shipped",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    confirmed = "confirmed",
    processing = "processing"
}
export enum PaymentMethod {
    cod = "cod",
    bank_transfer = "bank_transfer"
}
export enum ProductForm {
    bar = "bar",
    rod = "rod",
    angle = "angle",
    coil = "coil",
    pipe = "pipe",
    wire = "wire",
    sheet = "sheet",
    plate = "plate"
}
export enum Unit {
    kg = "kg",
    ton = "ton",
    meter = "meter",
    piece = "piece"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addOrderNotes(id: bigint, notes: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(product: Product): Promise<void>;
    deleteProduct(id: bigint): Promise<void>;
    filterProducts(metalType: MetalType, form: ProductForm): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOrder(id: bigint): Promise<Order>;
    getProduct(id: bigint): Promise<Product>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listActiveProducts(): Promise<Array<Product>>;
    listOrders(): Promise<Array<Order>>;
    placeOrder(order: Order): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateOrderStatus(id: bigint, status: OrderStatus): Promise<void>;
    updateProduct(id: bigint, product: Product): Promise<void>;
}
