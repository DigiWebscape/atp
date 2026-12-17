/**
 * Agent Transaction Protocol (ATP/1.0) Specification Types
 * Standalone TypeScript interfaces for machine discovery, catalog queries,
 * ephemeral reservation locks, and settlement handshakes.
 */
export type AtpProtocolVersion = '1.0' | 'ATP/1.0';
export type SubscriptionInterval = 'monthly' | 'quarterly' | 'annual';
export type AtpReservationStatus = 'active' | 'expired' | 'settled' | 'cancelled';
export interface AtpManifestEndpoints {
    catalog?: string;
    inventory: string;
    reserve: string;
    quote?: string;
    status?: string;
    complete?: string;
    cancel?: string;
    subscriptions?: string;
}
export interface AtpManifestSettlement {
    payment_architecture?: string;
    currency_settlement?: string;
    idempotency_required?: boolean;
}
export interface AtpManifestCompliance {
    zero_cookie_checkout?: boolean;
    rfc_9309_crawler_friendly?: boolean;
    operator?: string;
}
export interface AtpManifest {
    $schema?: string;
    atp_version: AtpProtocolVersion;
    name: string;
    description?: string;
    canonical_url: string;
    documentation?: string;
    currency: string;
    reservation_ttl_seconds: number;
    endpoints: AtpManifestEndpoints;
    settlement?: AtpManifestSettlement;
    compliance?: AtpManifestCompliance;
}
export interface AtpProductVariant {
    id: string;
    sku: string;
    title: string;
    price_cents: number;
    stock_quantity: number;
    in_stock: boolean;
    options?: Record<string, string>;
}
export interface AtpCatalogItem {
    sku: string;
    title: string;
    in_stock: boolean;
    available_quantity: number;
    currency: string;
    unit_price_cents: number;
    reservation_ttl_seconds?: number;
    agent_purchase_enabled?: boolean;
    checkout_url?: string;
    is_subscription?: boolean;
    subscription_interval?: SubscriptionInterval;
    variants?: AtpProductVariant[];
    metadata?: Record<string, unknown>;
}
export interface AtpCatalogResponse {
    tenant_id?: string;
    currency?: string;
    items: AtpCatalogItem[];
}
export interface AtpReservationItem {
    sku: string;
    title: string;
    quantity: number;
    unit_price_cents: number;
    variant_id?: string;
    is_subscription?: boolean;
    subscription_interval?: SubscriptionInterval;
}
export interface AtpReservationRequest {
    customer_email: string;
    customer_name?: string;
    items: Array<{
        sku: string;
        quantity: number;
        variant_id?: string;
    }>;
    shipping_country?: string;
    coupon_code?: string;
}
export interface AtpReservationResponse {
    reservation_id: string;
    tenant_id?: string;
    customer_email?: string;
    status: AtpReservationStatus;
    expires_at: string;
    ttl_remaining_seconds: number;
    currency: string;
    subtotal_cents: number;
    discount_cents: number;
    shipping_cents: number;
    total_cents: number;
    checkout_url?: string;
    items: AtpReservationItem[];
}
export type AtpWebhookEventType = 'atp.order.created' | 'atp.order.reserved' | 'atp.order.completed' | 'atp.order.cancelled' | 'atp.subscription.created' | 'atp.subscription.cancelled' | 'atp.subscription.renewed';
export interface AtpWebhookPayload<T = Record<string, unknown>> {
    id: string;
    event: AtpWebhookEventType;
    timestamp: string;
    tenant_id?: string;
    data: T;
}
export interface AtpValidationIssue {
    severity: 'error' | 'warning';
    field: string;
    message: string;
}
export interface AtpValidationReport {
    valid: boolean;
    target: string;
    issues: AtpValidationIssue[];
    manifest?: AtpManifest;
}
//# sourceMappingURL=types.d.ts.map