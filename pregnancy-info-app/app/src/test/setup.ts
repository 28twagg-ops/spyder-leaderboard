import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// Lazy route chunks can take longer than the 1 s default on a busy CI runner.
configure({ asyncUtilTimeout: 4000 })
