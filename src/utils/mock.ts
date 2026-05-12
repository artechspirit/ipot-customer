/**
 * Simulates network delay for mock API calls
 */
export const delay = (ms: number = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Randomly fails requests to test error boundaries (10% chance)
 */
export const maybeFail = (failureRate: number = 0.1): void => {
  if (Math.random() < failureRate) {
    throw new Error("Network request failed. Please try again.");
  }
};
