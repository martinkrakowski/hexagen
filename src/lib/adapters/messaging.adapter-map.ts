const toKebabCase = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

export const messagingAdapterMap = {
    BullMQ: {
        deps: { bullmq: '^5.8.2', ioredis: '^5.4.1' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('BullMQ')}.adapter.ts`,
            content: `// BullMQ implementation for a message queue\nexport class BullMQAdapter {\n  // TODO: Implement queue adapter\n}\n`
        })
    },
    Temporal: {
        deps: { '@temporalio/client': '^1.9.3' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('Temporal')}.adapter.ts`,
            content: `// Temporal implementation for a message queue\nexport class TemporalAdapter {\n  // TODO: Implement queue adapter\n}\n`
        })
    },
    RabbitMQ: {
        deps: { amqplib: '^0.10.4' },
        devDeps: { '@types/amqplib': '^0.10.5' },
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('RabbitMQ')}.adapter.ts`,
            content: `// RabbitMQ implementation for a message queue\nexport class RabbitMQAdapter {\n  // TODO: Implement queue adapter\n}\n`
        })
    }
}
