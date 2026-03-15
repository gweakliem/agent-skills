import { Type } from "@mariozechner/pi-ai";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import NewsAPI from "newsapi";

interface TopHeadlinesParams {
	query?: string;
	sources?: string;
	category?: string;
	language?: string;
	country?: string;
	pageSize?: number;
	page?: number;
}

interface EverythingParams {
	query?: string;
	from?: string;
	to?: string;
	language?: string;
	sortBy?: "relevancy" | "popularity" | "publishedAt";
	pageSize?: number;
	page?: number;
}

interface SourcesParams {
	category?: string;
	language?: string;
	country?: string;
}

function createClient() {
	const apiKey = process.env.NEWS_API_KEY;
	if (!apiKey) {
		throw new Error("NEWS_API_KEY environment variable is required for the NewsAPI extension");
	}
	return new NewsAPI(apiKey);
}

export default function newsApiExtension(pi: ExtensionAPI) {
	const TOOL_NAMESPACE = "news";

	pi.registerTool({
		name: `${TOOL_NAMESPACE}_getTopHeadlines`,
		label: "Get Top Headlines",
		description:
			'Get top headlines by country, category, or source. Use for requests like "US business news" or "news from BBC".',
		parameters: Type.Object({
			country: Type.Optional(Type.String({ description: "2-letter country code, e.g. us, gb, de" })),
			category: Type.Optional(
				Type.String({
					description:
						"News category such as business, entertainment, general, health, science, sports, technology",
				}),
			),
			sources: Type.Optional(
				Type.String({ description: "Comma-separated list of source identifiers, e.g. bbc-news, cnn" }),
			),
			query: Type.Optional(
				Type.String({ description: "Keywords or a phrase to search for within the top headlines" }),
			),
			language: Type.Optional(
				Type.String({ description: "2-letter language code, e.g. en, de, fr. Defaults to en." }),
			),
			pageSize: Type.Optional(
				Type.Number({ description: "Number of results to return per page (max 100). Defaults to 10." }),
			),
			page: Type.Optional(Type.Number({ description: "Page number for paginated results. Defaults to 1." })),
		}),

		async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
			const args = params as TopHeadlinesParams;
			const newsapi = createClient();

			const res = await newsapi.v2.topHeadlines({
				q: args.query,
				sources: args.sources,
				category: args.category,
				language: args.language ?? "en",
				country: args.country,
				pageSize: args.pageSize ?? 10,
				page: args.page ?? 1,
			});

			const result = {
				status: res.status,
				totalResults: res.totalResults,
				articles: res.articles?.map((a) => ({
					source: {
						id: a.source?.id ?? null,
						name: a.source?.name ?? null,
					},
					author: a.author ?? null,
					title: a.title ?? null,
					description: a.description ?? null,
					url: a.url ?? null,
					urlToImage: a.urlToImage ?? null,
					publishedAt: a.publishedAt ?? null,
					content: a.content ?? null,
				})),
			};

			return {
				content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
				details: result,
			};
		},
	});

	pi.registerTool({
		name: `${TOOL_NAMESPACE}_searchEverything`,
		label: "Search Everything",
		description:
			'Search all news articles for a given topic. Use for queries like "news about bitcoin" or general searches.',
		parameters: Type.Object({
			query: Type.Optional(
				Type.String({
					description: "Keywords or a phrase to search for in all articles. May be omitted for very general news.",
				}),
			),
			from: Type.Optional(
				Type.String({ description: "Oldest article date (ISO 8601, e.g. 2024-01-01 or 2024-01-01T00:00:00)." }),
			),
			to: Type.Optional(Type.String({ description: "Newest article date (ISO 8601)." })),
			language: Type.Optional(
				Type.String({ description: "2-letter language code, e.g. en, de, fr. Defaults to en." }),
			),
			sortBy: Type.Optional(Type.String({ description: "Sort order of results. Defaults to publishedAt." })),
			pageSize: Type.Optional(Type.Number({ description: "Number of results per page (max 100). Defaults to 10." })),
			page: Type.Optional(Type.Number({ description: "Page number for paginated results. Defaults to 1." })),
		}),

		async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
			const args = params as EverythingParams;
			const newsapi = createClient();

			const res = await newsapi.v2.everything({
				q: args.query,
				from: args.from,
				to: args.to,
				language: args.language ?? "en",
				sortBy: args.sortBy,
				pageSize: args.pageSize ?? 10,
				page: args.page ?? 1,
			});

			const result = {
				status: res.status,
				totalResults: res.totalResults,
				articles: res.articles?.map((a) => ({
					source: {
						id: a.source?.id ?? null,
						name: a.source?.name ?? null,
					},
					author: a.author ?? null,
					title: a.title ?? null,
					description: a.description ?? null,
					url: a.url ?? null,
					urlToImage: a.urlToImage ?? null,
					publishedAt: a.publishedAt ?? null,
					content: a.content ?? null,
				})),
			};

			return {
				content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
				details: result,
			};
		},
	});

	pi.registerTool({
		name: `${TOOL_NAMESPACE}_listSources`,
		label: "List Sources",
		description:
			"List available news sources, optionally filtered by category, language, or country. Use when the user asks what news sources are available.",
		parameters: Type.Object({
			category: Type.Optional(
				Type.String({ description: "Category to filter sources by, e.g. business, technology." }),
			),
			language: Type.Optional(Type.String({ description: "2-letter language code to filter sources, e.g. en." })),
			country: Type.Optional(Type.String({ description: "2-letter country code to filter sources, e.g. us, gb." })),
		}),

		async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
			const args = params as SourcesParams;
			const newsapi = createClient();

			const res = await newsapi.v2.sources({
				category: args.category,
				language: args.language ?? "en",
				country: args.country,
			});

			const result = {
				status: res.status,
				sources: res.sources?.map((s) => ({
					id: s.id ?? null,
					name: s.name ?? null,
					description: s.description ?? null,
					url: s.url ?? null,
					category: s.category ?? null,
					language: s.language ?? null,
					country: s.country ?? null,
				})),
			};

			return {
				content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
				details: result,
			};
		},
	});
}
