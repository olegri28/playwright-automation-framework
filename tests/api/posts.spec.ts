import { test, expect } from '@playwright/test';
import { postData } from '../../test-data/posts';
import { expectPost, expectPosts } from '../../utils/api-assertions';

test.describe('JSONPlaceholder posts', () => {
  test('GET /posts returns a non-empty collection of valid posts', async ({ request }) => {
    const response = await request.get('/posts');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    const posts: unknown = await response.json();
    expectPosts(posts);
    expect(posts.length).toBeGreaterThan(0);
    expect(new Set(posts.map((post) => post.id)).size).toBe(posts.length);
    for (const post of posts) {
      expect(post.id).toBeGreaterThan(0);
      expect(post.userId).toBeGreaterThan(0);
    }
  });

  test('GET /posts/:id returns the requested post', async ({ request }) => {
    const response = await request.get(`/posts/${postData.existingId}`);

    expect(response.status()).toBe(200);
    const post: unknown = await response.json();
    expectPost(post);
    expect(post.id).toBe(postData.existingId);
    expect(post.userId).toBe(postData.existingUserId);
  });

  test('GET /posts/:id returns the last post at the upper id boundary', async ({ request }) => {
    const response = await request.get(`/posts/${postData.lastId}`);

    expect(response.status()).toBe(200);
    const post: unknown = await response.json();
    expectPost(post);
    expect(post.id).toBe(postData.lastId);
  });

  test('POST /posts echoes the submitted fields and assigns an id', async ({ request }) => {
    const response = await request.post('/posts', { data: postData.newPost });

    expect(response.status()).toBe(201);
    const post: unknown = await response.json();
    expectPost(post);
    expect(post).toMatchObject(postData.newPost);
    expect(Number.isInteger(post.id)).toBe(true);
    expect(post.id).toBeGreaterThan(0);
  });

  test('PUT /posts/:id returns the replaced post', async ({ request }) => {
    const response = await request.put(`/posts/${postData.existingId}`, {
      data: postData.updatedPost,
    });

    expect(response.status()).toBe(200);
    const post: unknown = await response.json();
    expectPost(post);
    expect(post).toMatchObject({ ...postData.updatedPost, id: postData.existingId });
  });

  test('PATCH /posts/:id changes only the submitted field', async ({ request }) => {
    const original: unknown = await (await request.get(`/posts/${postData.existingId}`)).json();
    expectPost(original);

    const response = await request.patch(`/posts/${postData.existingId}`, {
      data: { title: postData.patchedTitle },
    });

    expect(response.status()).toBe(200);
    const patched: unknown = await response.json();
    expectPost(patched);
    expect(patched).toEqual({ ...original, title: postData.patchedTitle });
  });

  test('DELETE /posts/:id returns 200 with an empty body', async ({ request }) => {
    const response = await request.delete(`/posts/${postData.existingId}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({});
  });

  test('PUT /posts/:id returns 404 for a nonexistent post', async ({ request }) => {
    const response = await request.put(`/posts/${postData.missingId}`, {
      data: postData.updatedPost,
    });

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({});
  });

  test('GET /posts/:id returns 404 for a nonexistent post', async ({ request }) => {
    const response = await request.get(`/posts/${postData.missingId}`);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({});
  });

  for (const invalidId of postData.invalidIds) {
    test(`GET /posts/${invalidId} returns 404 for an invalid post id`, async ({ request }) => {
      const response = await request.get(`/posts/${invalidId}`);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({});
    });
  }

  test('GET /posts with userId returns only that user\'s posts', async ({ request }) => {
    const response = await request.get('/posts', { params: { userId: postData.existingUserId } });

    expect(response.status()).toBe(200);
    const posts: unknown = await response.json();
    expectPosts(posts);
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.userId).toBe(postData.existingUserId);
    }
  });

  test('GET /posts with an unknown userId returns an empty collection', async ({ request }) => {
    const response = await request.get('/posts', { params: { userId: postData.unknownUserId } });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});
