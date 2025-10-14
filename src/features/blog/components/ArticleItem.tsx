import Image from "next/image";
import Link from "next/link";
import { truncateChars } from "@/features/blog/utils/format";
import type { Article } from "@/features/blog/types";
import "@/styles/component/articleItem.css";

type Props = {
  article: Article;
  basePath?: string;
};

export default function ArticleItem({ article, basePath = "/blog" }: Props) {
  const categoryLabel = article.category?.name ?? "Uncategorized";

  return (
    <li className="article-item">
      <Link href={`${basePath}/${article.slug || article.id}`}>
        <figure>
          <Image
            src={article.eyecatch?.url || "/article--empty.png"}
            alt={article.title}
            width={article.eyecatch?.width || 460}
            height={article.eyecatch?.height || 300}
            loading="lazy"
          />
          <span className="article-item__category">{categoryLabel}</span>
        </figure>
        <h3>{truncateChars(article.title, 30)}</h3>
      </Link>
    </li>
  );
}
