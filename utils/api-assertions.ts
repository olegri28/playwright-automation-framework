import { expect } from '@playwright/test';
import type { Post } from '../test-data/posts';

export function expectPost(value: unknown): asserts value is Post {
  expect(value).toMatchObject({
    userId: expect.any(Number),
    id: expect.any(Number),
    title: expect.stringMatching(/\S/),
    body: expect.stringMatching(/\S/),
  });
}

export function expectPosts(value: unknown): asserts value is Post[] {
  if (!Array.isArray(value)) {
    throw new TypeError('Expected the posts response to be an array');
  }
  for (const post of value) {
    expectPost(post);
  }
}
