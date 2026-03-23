export default {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>setupTests.js"],
  transform: {
    "^.+\\.jsx?$": "babel-jest",
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@components/(.*)$": "<rootDir>/src/components/$1",
    "^@hooks/(.*)$": "<rootDir>/src/hooks/$1",
    "\\.(css|less)$": "identity-obj-proxy",
  },
};
