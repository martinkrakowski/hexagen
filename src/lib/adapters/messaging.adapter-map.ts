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
            content: `import type { IMessagingPort } from '../../application';

// BullMQ implementation for a message queue
export class BullMQAdapter implements IMessagingPort {
  // TODO: Implement queue adapter
  async sendMessage(queue: string, message: any): Promise<void> {
    console.log('Sending message to BullMQ queue:', queue, message);
  }
}
`
        })
    },
    Temporal: {
        deps: { '@temporalio/client': '^1.9.3' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('Temporal')}.adapter.ts`,
            content: `import type { IMessagingPort } from '../../application';

// Temporal implementation for a message queue
export class TemporalAdapter implements IMessagingPort {
  // TODO: Implement queue adapter
  async sendMessage(queue: string, message: any): Promise<void> {
    console.log('Sending message to Temporal queue:', queue, message);
  }
}
`
        })
    },
    RabbitMQ: {
        deps: { amqplib: '^0.10.4' },
        devDeps: { '@types/amqplib': '^0.10.5' },
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('RabbitMQ')}.adapter.ts`,
            content: `import type { IMessagingPort } from '../../application';

// RabbitMQ implementation for a message queue
export class RabbitMQAdapter implements IMessagingPort {
  // TODO: Implement queue adapter
  async sendMessage(queue: string, message: any): Promise<void> {
    console.log('Sending message to RabbitMQ queue:', queue, message);
  }
}
`
        })
    }
}
