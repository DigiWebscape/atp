export function validateManifestObject(data, target = 'memory') {
    const issues = [];
    if (!data || typeof data !== 'object') {
        return {
            valid: false,
            target,
            issues: [{ severity: 'error', field: 'root', message: 'Manifest must be a non-null object' }]
        };
    }
    const m = data;
    // Check version
    if (!m.atp_version) {
        issues.push({ severity: 'error', field: 'atp_version', message: 'Missing required field atp_version' });
    }
    else if (m.atp_version !== '1.0' && m.atp_version !== 'ATP/1.0') {
        issues.push({
            severity: 'error',
            field: 'atp_version',
            message: `Invalid atp_version: "${m.atp_version}". Expected "1.0" or "ATP/1.0"`
        });
    }
    // Check name
    if (!m.name || typeof m.name !== 'string' || m.name.trim().length === 0) {
        issues.push({ severity: 'error', field: 'name', message: 'Missing or empty field: name' });
    }
    // Check canonical_url
    if (!m.canonical_url || typeof m.canonical_url !== 'string') {
        issues.push({ severity: 'error', field: 'canonical_url', message: 'Missing required field: canonical_url' });
    }
    else if (!m.canonical_url.startsWith('https://')) {
        issues.push({
            severity: 'warning',
            field: 'canonical_url',
            message: 'canonical_url should use HTTPS protocol'
        });
    }
    // Check currency
    if (!m.currency || typeof m.currency !== 'string') {
        issues.push({ severity: 'error', field: 'currency', message: 'Missing required field: currency' });
    }
    else if (!/^[A-Z]{3}$/.test(m.currency)) {
        issues.push({
            severity: 'error',
            field: 'currency',
            message: `currency must be a 3-letter ISO 4217 code (e.g. USD, EUR), got "${m.currency}"`
        });
    }
    // Check reservation_ttl_seconds
    if (typeof m.reservation_ttl_seconds !== 'number') {
        issues.push({
            severity: 'error',
            field: 'reservation_ttl_seconds',
            message: 'Missing required number: reservation_ttl_seconds'
        });
    }
    else if (m.reservation_ttl_seconds < 60 || m.reservation_ttl_seconds > 3600) {
        issues.push({
            severity: 'warning',
            field: 'reservation_ttl_seconds',
            message: `reservation_ttl_seconds recommended range is 60–3600 seconds, got ${m.reservation_ttl_seconds}`
        });
    }
    // Check endpoints
    if (!m.endpoints || typeof m.endpoints !== 'object') {
        issues.push({ severity: 'error', field: 'endpoints', message: 'Missing required object: endpoints' });
    }
    else {
        if (!m.endpoints.inventory) {
            issues.push({
                severity: 'error',
                field: 'endpoints.inventory',
                message: 'endpoints.inventory is mandatory for autonomous inventory checks'
            });
        }
        if (!m.endpoints.reserve) {
            issues.push({
                severity: 'error',
                field: 'endpoints.reserve',
                message: 'endpoints.reserve is mandatory for ephemeral quote locks'
            });
        }
    }
    // Compliance checks
    if (m.compliance) {
        if (m.compliance.zero_cookie_checkout !== true) {
            issues.push({
                severity: 'warning',
                field: 'compliance.zero_cookie_checkout',
                message: 'ATP/1.0 strongly recommends zero_cookie_checkout: true for automated agent safety'
            });
        }
    }
    return {
        valid: issues.filter((i) => i.severity === 'error').length === 0,
        target,
        issues,
        manifest: m
    };
}
export function validateCatalogObject(data) {
    const issues = [];
    if (!data || typeof data !== 'object') {
        return { valid: false, issues: [{ severity: 'error', field: 'root', message: 'Catalog must be an object' }] };
    }
    const cat = data;
    if (!Array.isArray(cat.items)) {
        return { valid: false, issues: [{ severity: 'error', field: 'items', message: 'items must be an array' }] };
    }
    for (let idx = 0; idx < cat.items.length; idx++) {
        const item = cat.items[idx];
        if (!item.sku)
            issues.push({ severity: 'error', field: `items[${idx}].sku`, message: 'SKU is required' });
        if (!item.title)
            issues.push({ severity: 'error', field: `items[${idx}].title`, message: 'Title is required' });
        if (typeof item.in_stock !== 'boolean') {
            issues.push({ severity: 'error', field: `items[${idx}].in_stock`, message: 'in_stock boolean is required' });
        }
        if (typeof item.unit_price_cents !== 'number' || item.unit_price_cents < 0) {
            issues.push({
                severity: 'error',
                field: `items[${idx}].unit_price_cents`,
                message: 'unit_price_cents must be a non-negative integer'
            });
        }
    }
    return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
}
export function validateReservationObject(data) {
    const issues = [];
    if (!data || typeof data !== 'object') {
        return { valid: false, issues: [{ severity: 'error', field: 'root', message: 'Reservation must be an object' }] };
    }
    const res = data;
    if (!res.reservation_id || !res.reservation_id.startsWith('res_')) {
        issues.push({
            severity: 'error',
            field: 'reservation_id',
            message: 'reservation_id must be prefixed with "res_"'
        });
    }
    if (!res.status || !['active', 'expired', 'settled', 'cancelled'].includes(res.status)) {
        issues.push({ severity: 'error', field: 'status', message: 'status must be active, expired, settled, or cancelled' });
    }
    if (typeof res.ttl_remaining_seconds !== 'number') {
        issues.push({ severity: 'error', field: 'ttl_remaining_seconds', message: 'ttl_remaining_seconds is required' });
    }
    if (typeof res.total_cents !== 'number') {
        issues.push({ severity: 'error', field: 'total_cents', message: 'total_cents is required' });
    }
    return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
}
export function validateWebhookPayload(data) {
    const issues = [];
    if (!data || typeof data !== 'object') {
        return { valid: false, issues: [{ severity: 'error', field: 'root', message: 'Webhook payload must be an object' }] };
    }
    const wh = data;
    if (!wh.id)
        issues.push({ severity: 'error', field: 'id', message: 'Webhook event id is required' });
    if (!wh.event || !wh.event.startsWith('atp.')) {
        issues.push({
            severity: 'error',
            field: 'event',
            message: 'Event name must belong to canonical atp.* namespace'
        });
    }
    if (!wh.timestamp)
        issues.push({ severity: 'error', field: 'timestamp', message: 'timestamp is required' });
    if (!wh.data || typeof wh.data !== 'object') {
        issues.push({ severity: 'error', field: 'data', message: 'data payload object is required' });
    }
    return { valid: issues.filter((i) => i.severity === 'error').length === 0, issues };
}
//# sourceMappingURL=validator.js.map