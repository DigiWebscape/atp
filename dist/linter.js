import fs from 'node:fs';
import { validateManifestObject } from './validator.js';
export async function lintManifestFile(filePath) {
    try {
        if (!fs.existsSync(filePath)) {
            return {
                valid: false,
                target: filePath,
                issues: [{ severity: 'error', field: 'file', message: `File not found: ${filePath}` }]
            };
        }
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw);
        return validateManifestObject(parsed, filePath);
    }
    catch (err) {
        return {
            valid: false,
            target: filePath,
            issues: [
                {
                    severity: 'error',
                    field: 'json',
                    message: `JSON parse error: ${err instanceof Error ? err.message : String(err)}`
                }
            ]
        };
    }
}
export async function lintRemoteUrl(url, options = {}) {
    const timeoutMs = options.timeoutMs ?? 8000;
    const issues = [];
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        const res = await fetch(url, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'User-Agent': 'DigiWebscape-ATP-Linter/1.0'
            },
            signal: controller.signal
        });
        clearTimeout(timer);
        // Header checks
        if (!res.ok) {
            return {
                valid: false,
                target: url,
                issues: [
                    {
                        severity: 'error',
                        field: 'http',
                        message: `Endpoint returned HTTP status ${res.status} (${res.statusText})`
                    }
                ]
            };
        }
        const setCookie = res.headers.get('set-cookie');
        if (setCookie) {
            issues.push({
                severity: 'error',
                field: 'headers.set-cookie',
                message: 'Violation of Zero-Cookie mandate: Server returned Set-Cookie on discovery endpoint'
            });
        }
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            issues.push({
                severity: 'warning',
                field: 'headers.content-type',
                message: `Content-Type should be application/json, got "${contentType}"`
            });
        }
        const json = await res.json();
        const manifestReport = validateManifestObject(json, url);
        // Merge issues
        const combinedIssues = [...issues, ...manifestReport.issues];
        // Optional: Probe remote endpoints
        if (options.checkRemoteEndpoints && manifestReport.manifest?.endpoints) {
            const endpoints = manifestReport.manifest.endpoints;
            if (endpoints.inventory) {
                try {
                    const invCtrl = new AbortController();
                    const invTimer = setTimeout(() => invCtrl.abort(), timeoutMs);
                    const invRes = await fetch(endpoints.inventory, {
                        headers: { Accept: 'application/json' },
                        signal: invCtrl.signal
                    });
                    clearTimeout(invTimer);
                    if (!invRes.ok) {
                        combinedIssues.push({
                            severity: 'warning',
                            field: 'endpoints.inventory',
                            message: `Inventory endpoint probe returned HTTP ${invRes.status}`
                        });
                    }
                }
                catch {
                    combinedIssues.push({
                        severity: 'warning',
                        field: 'endpoints.inventory',
                        message: 'Failed to reach inventory endpoint during probe'
                    });
                }
            }
        }
        return {
            valid: combinedIssues.filter((i) => i.severity === 'error').length === 0,
            target: url,
            issues: combinedIssues,
            manifest: manifestReport.manifest
        };
    }
    catch (err) {
        return {
            valid: false,
            target: url,
            issues: [
                {
                    severity: 'error',
                    field: 'network',
                    message: `Network probe failed: ${err instanceof Error ? err.message : String(err)}`
                }
            ]
        };
    }
}
//# sourceMappingURL=linter.js.map