import nextJest from "next/jest";

const createJestConfig = nextJest({
  dir: "./",
});

const config = {
  coverageProvider: "v8" as const,
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

export default createJestConfig(config);
