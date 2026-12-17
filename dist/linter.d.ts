import type { AtpValidationReport } from './types.js';
export interface LintOptions {
    checkRemoteEndpoints?: boolean;
    timeoutMs?: number;
}
export declare function lintManifestFile(filePath: string): Promise<AtpValidationReport>;
export declare function lintRemoteUrl(url: string, options?: LintOptions): Promise<AtpValidationReport>;
//# sourceMappingURL=linter.d.ts.map