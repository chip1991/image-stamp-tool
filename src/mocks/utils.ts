import { delay, HttpResponse } from 'msw';

export async function simulateNetwork() {
  // Random delay between 300ms and 800ms
  const randomDelay = Math.floor(Math.random() * 500) + 300;
  await delay(randomDelay);

  // 1% chance of 500 error
  if (Math.random() < 0.01) {
    throw new HttpResponse(null, { status: 500, statusText: 'Simulated Network Error' });
  }
}
