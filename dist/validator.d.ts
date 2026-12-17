import type { AtpValidationIssue, AtpValidationReport } from './types.js';
export declare function validateManifestObject(data: unknown, target?: string): AtpValidationReport;
export declare function validateCatalogObject(data: unknown): {
    valid: boolean;
    issues: AtpValidationIssue[];
};
export declare function validateReservationObject(data: unknown): {
    valid: boolean;
    issues: AtpValidationIssue[];
};
export declare function validateWebhookPayload(data: unknown): {
    valid: boolean;
    issues: AtpValidationIssue[];
};
//# sourceMappingURL=validator.d.ts.map