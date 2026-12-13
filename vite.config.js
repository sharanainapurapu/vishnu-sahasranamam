import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// When deploying to a custom domain (programs.austinhanuman.org) the site is
// served from the root, so base must be '/'. The /vishnu-sahasranamam/ sub-path
// was only needed when served directly from github.io without a custom domain.
export default defineConfig({
  plugins: [react()],
  base: '/',
})
