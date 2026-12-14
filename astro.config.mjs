import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: {
    build: {
      rolldownOptions: {
        output: {
          // Cache the WebGL renderer separately from the project models.
          codeSplitting: {
            groups: [
              { name: 'three-core', test: /three\.core\.js$/ },
              { name: 'three-renderer', test: /three\.module\.js$/ },
            ],
          },
        },
      },
    },
  },
});
