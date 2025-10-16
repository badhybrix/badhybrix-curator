// apps/api/src/domains/submission/application/queries/get-community-feed.query.ts

export class GetCommunityFeedQuery {
  constructor(
    public readonly page: number = 1,
    public readonly limit: number = 10,
  ) {}
}
