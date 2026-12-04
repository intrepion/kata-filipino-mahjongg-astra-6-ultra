import {fileURLToPath} from 'node:url';
const baseURL='http://127.0.0.1:43861';
export default {
 testDir:'.',testMatch:'table.browser-case.mjs',workers:1,
 outputDir:process.env.SUDOKU_COVERAGE_OUTPUT,
 use:{baseURL,browserName:'chromium'},
 webServer:{cwd:fileURLToPath(new URL('../../',import.meta.url)),
  command:'node node_modules/vite/bin/vite.js --config .github/coverage/vite.config.mjs',
  url:baseURL,reuseExistingServer:false}
};
