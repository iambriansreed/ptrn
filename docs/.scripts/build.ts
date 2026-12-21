import { execSync } from 'child_process';

const { MODE } = process.env;

console.log(`Building in ${MODE} mode`);

// The browser bundle, then the server entry the prerender renders each route with (dist-ssr/, outside the deploy),
// then the prerender itself, which also writes dist/404.html.
execSync(
    [
        'npm run meta',
        'vite build',
        'vite build --ssr src/entry-server.tsx --outDir dist-ssr',
        'vite-node ./.scripts/prerender.ts',
    ].join(' && '),
    { stdio: 'inherit' },
);
