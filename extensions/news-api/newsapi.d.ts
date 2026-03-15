declare module "newsapi" {
	interface Article {
		source?: { id?: string | null; name?: string | null };
		author?: string | null;
		title?: string | null;
		description?: string | null;
		url?: string | null;
		urlToImage?: string | null;
		publishedAt?: string | null;
		content?: string | null;
	}

	interface Source {
		id?: string | null;
		name?: string | null;
		description?: string | null;
		url?: string | null;
		category?: string | null;
		language?: string | null;
		country?: string | null;
	}

	interface TopHeadlinesOptions {
		q?: string;
		sources?: string;
		category?: string;
		language?: string;
		country?: string;
		pageSize?: number;
		page?: number;
	}

	interface EverythingOptions {
		q?: string;
		from?: string;
		to?: string;
		language?: string;
		sortBy?: string;
		pageSize?: number;
		page?: number;
	}

	interface SourcesOptions {
		category?: string;
		language?: string;
		country?: string;
	}

	interface ArticlesResponse {
		status: string;
		totalResults: number;
		articles: Article[];
	}

	interface SourcesResponse {
		status: string;
		sources: Source[];
	}

	interface NewsAPIV2 {
		topHeadlines(options: TopHeadlinesOptions): Promise<ArticlesResponse>;
		everything(options: EverythingOptions): Promise<ArticlesResponse>;
		sources(options: SourcesOptions): Promise<SourcesResponse>;
	}

	class NewsAPI {
		constructor(apiKey: string);
		v2: NewsAPIV2;
	}

	export = NewsAPI;
}
