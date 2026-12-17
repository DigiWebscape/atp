#!/usr/bin/env node
import path from 'node:path';
import { lintManifestFile, lintRemoteUrl } from './linter.js';
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        console.log(`
Agent Transaction Protocol (ATP/1.0) Compliance Linter

Usage:
  atp-lint <url-or-file> [options]
  npx @digiwebscape/atp <url-or-file> [options]

Examples:
  atp-lint https://example.com/.well-known/atp.json
  atp-lint ./public/.well-known/atp.json
  atp-lint https://example.com/.well-known/atp.json --probe

Options:
  --probe          Actively probe declared endpoints for reachability
  --json           Output results as formatted JSON
  --help, -h       Display this help documentation
`);
        process.exit(0);
    }
    const target = args.find((a) => !a.startsWith('-')) || '';
    const probe = args.includes('--probe');
    const jsonOutput = args.includes('--json');
    if (!target) {
        console.error('Error: No target URL or file path specified.');
        process.exit(1);
    }
    let report;
    if (target.startsWith('http://') || target.startsWith('https://')) {
        if (!jsonOutput) {
            console.log(`Auditing live ATP manifest at: ${target}...`);
        }
        report = await lintRemoteUrl(target, { checkRemoteEndpoints: probe });
    }
    else {
        const resolvedPath = path.resolve(process.cwd(), target);
        if (!jsonOutput) {
            console.log(`Auditing local ATP manifest at: ${resolvedPath}...`);
        }
        report = await lintManifestFile(resolvedPath);
    }
    if (jsonOutput) {
        console.log(JSON.stringify(report, null, 2));
        process.exit(report.valid ? 0 : 1);
    }
    console.log('\n======================================================');
    console.log('       ATP/1.0 COMPLIANCE AUDIT REPORT');
    console.log('======================================================');
    console.log(`Target:  ${report.target}`);
    console.log(`Status:  ${report.valid ? 'PASSED (Compliant)' : 'FAILED (Non-compliant)'}`);
    console.log(`Issues:  ${report.issues.length}`);
    console.log('------------------------------------------------------');
    if (report.issues.length === 0) {
        console.log('✓ 100% Compliant: Zero errors or warnings detected.');
    }
    else {
        for (const issue of report.issues) {
            const badge = issue.severity === 'error' ? '[ERROR]' : '[WARN]';
            console.log(`${badge} [${issue.field}] ${issue.message}`);
        }
    }
    if (report.manifest) {
        console.log('\nManifest Snapshot:');
        console.log(`  Protocol Version: ${report.manifest.atp_version}`);
        console.log(`  Name:             ${report.manifest.name}`);
        console.log(`  Currency:         ${report.manifest.currency}`);
        console.log(`  Reservation TTL:  ${report.manifest.reservation_ttl_seconds}s`);
        console.log(`  Inventory URL:    ${report.manifest.endpoints?.inventory || 'N/A'}`);
        console.log(`  Reserve URL:      ${report.manifest.endpoints?.reserve || 'N/A'}`);
    }
    console.log('======================================================\n');
    process.exit(report.valid ? 0 : 1);
}
main().catch((err) => {
    console.error('Fatal linter execution error:', err);
    process.exit(1);
});
//# sourceMappingURL=cli.js.map