// Versu configuration - https://versuhq.github.io/guide/config/configuration-file
import type { VersuConfig } from '@versu/core'

export default {
  // Loaded explicitly instead of scanning node_modules
  plugins: ['@versu/plugin-node']
} satisfies VersuConfig
