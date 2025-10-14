export interface Category {
  id: string;
  name: string;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  eyecatch?: {
    url: string;
    height: number;
    width: number;
  };
  category: Category;
  slug: string;
  publishedAt: string;
}

export interface ArticleResponse {
  contents: Article[];
  totalCount: number;
  offset: number;
  limit: number;
}
