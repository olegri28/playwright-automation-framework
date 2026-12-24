export type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

export const postData = {
  existingId: 1,
  lastId: 100,
  missingId: 999_999,
  invalidIds: [0, 101, 'abc'],
  existingUserId: 1,
  unknownUserId: 999_999,
  updatedPost: {
    userId: 1,
    title: 'An updated portfolio automation example',
    body: 'Updated by a Playwright API test against a public demo.',
  } satisfies Omit<Post, 'id'>,
  patchedTitle: 'A patched title',
  newPost: {
    userId: 1,
    title: 'A portfolio automation example',
    body: 'Created by a Playwright API test against a public demo.',
  } satisfies Omit<Post, 'id'>,
} as const;
