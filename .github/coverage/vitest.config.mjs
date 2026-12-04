import base from './vite.config.mjs';
import {fileURLToPath} from 'node:url';
export default {...base,test:{include:['src/**/*.test.ts'],setupFiles:[fileURLToPath(new URL('./vitest-unit-coverage.mjs',import.meta.url))]}};
