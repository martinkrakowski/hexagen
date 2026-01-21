
import { angularDriver } from './angular.driver';
import { expressDriver } from './express.driver';
import { fastifyDriver } from './fastify.driver';
import { nestjsDriver } from './nestjs.driver';
import { nextJsDriver } from './next-js.driver';
import { reactRouter7Driver } from './react-router-7.driver';
import { remixDriver } from './remix.driver';
import { vueJsDriver } from './vue-js.driver';

export const DRIVER_MAP = {
  'Next.js': nextJsDriver,
  'Remix': remixDriver,
  'React Router 7': reactRouter7Driver,
  'Vue.js': vueJsDriver,
  'Angular': angularDriver,
  'NestJS': nestjsDriver,
  'Fastify': fastifyDriver,
  'Express': expressDriver,
} as const;
