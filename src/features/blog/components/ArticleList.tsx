import ArticleItem from "./ArticleItem";
import styles from "@/styles/component/ArticleList.module.css";
import type { Article } from "@/features/blog/types";

type Props = {
  articles: Article[];
  basePath?: string;
};

export default function ArticleList({ articles, basePath = "/blog" }: Props) {
  return (
    <div>
      <ul className={styles.list}>
        {articles.map((article) => (
          <ArticleItem
            article={article}
            basePath={basePath}
            key={article.id ?? article.slug}
          />
        ))}
      </ul>
    </div>
  );
}
