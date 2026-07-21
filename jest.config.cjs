/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'node',
  roots: ['<rootDir>'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^server-only$': '<rootDir>/__tests__/mocks/server-only.ts',
  },
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          module: 'commonjs',
          moduleResolution: 'node',
          esModuleInterop: true,
          paths: { '@/*': ['./*'] },
        },
      },
    ],
  },
  clearMocks: true,
  collectCoverageFrom: [
    'lib/skills/**/*.ts',
    'lib/activity/stage-activity.ts',
    'lib/dashboard/metrics.ts',
    'lib/saved-views/**/*.ts',
    'lib/markdown/**/*.ts',
    'lib/services/result.ts',
    'app/api/**/route.ts',
  ],
  coveragePathIgnorePatterns: ['/node_modules/', '/.next/', '/app/generated/'],
}

module.exports = config
