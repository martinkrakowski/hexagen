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
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('OpenTelemetry')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '../../application';

// OpenTelemetry implementation of ITelemetryPort
export class OpenTelemetryAdapter implements ITelemetryPort {
  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Tracking event with OTEL'); }
  async trackException(error: Error): Promise<void> { console.log('Tracking exception with OTEL'); }
}
`
        })
    },
    Prometheus: {
        deps: { 'prom-client': '^15.1.2' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('Prometheus')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '../../application';

// Prometheus implementation of ITelemetryPort
export class PrometheusAdapter implements ITelemetryPort {
  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Tracking event with Prometheus'); }
  async trackException(error: Error): Promise<void> { console.log('Tracking exception with Prometheus'); }
}
`
        })
    },
    Winston: {
        deps: { winston: '^3.13.0' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('Winston')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '../../application';

// Winston implementation of ITelemetryPort
export class WinstonAdapter implements ITelemetryPort {
  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Logging event with Winston'); }
  async trackException(error: Error): Promise<void> { console.log('Logging exception with Winston'); }
}
`
        })
    }
};
