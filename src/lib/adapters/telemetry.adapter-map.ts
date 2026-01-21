const toKebabCase = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

export const telemetryProviderMap = {
    OpenTelemetry: {
        deps: { '@opentelemetry/api': '^1.8.0' },
        devDeps: {},
        adapterFile: (orgScope: string) => ({
            type: "file" as const,
            name: `${toKebabCase('OpenTelemetry')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '@${orgScope}/core/application';\n\n// OpenTelemetry implementation of ITelemetryPort\nexport class OpenTelemetryAdapter implements ITelemetryPort {\n  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Tracking event with OTEL'); }\n  async trackException(error: Error): Promise<void> { console.log('Tracking exception with OTEL'); }\n}\n`
        })
    },
    Prometheus: {
        deps: { 'prom-client': '^15.1.2' },
        devDeps: {},
        adapterFile: (orgScope: string) => ({
            type: "file" as const,
            name: `${toKebabCase('Prometheus')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '@${orgScope}/core/application';\n\n// Prometheus implementation of ITelemetryPort\nexport class PrometheusAdapter implements ITelemetryPort {\n  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Tracking event with Prometheus'); }\n  async trackException(error: Error): Promise<void> { console.log('Tracking exception with Prometheus'); }\n}\n`
        })
    },
    Winston: {
        deps: { winston: '^3.13.0' },
        devDeps: {},
        adapterFile: (orgScope: string) => ({
            type: "file" as const,
            name: `${toKebabCase('Winston')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '@${orgScope}/core/application';\n\n// Winston implementation of ITelemetryPort\nexport class WinstonAdapter implements ITelemetryPort {\n  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Logging event with Winston'); }\n  async trackException(error: Error): Promise<void> { console.log('Logging exception with Winston'); }\n}\n`
        })
    }
};
