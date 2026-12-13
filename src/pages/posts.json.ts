import { getSortedPosts } from "@utils/content-utils";
import { url } from "@utils/url-utils";
import type { APIContext } from "astro";
import { siteConfig } from "@/config";

const DEFAULT_BLOG_SITE = "https://blogs.dannyfeng.top/";
const MAIN_SITE = "https://dannyfeng.top/";

function formatDateYMD(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

export async function GET(context: APIContext) {
	const siteOrigin = (context.site?.toString() || DEFAULT_BLOG_SITE).replace(
		/\/?$/,
		"/",
	);
	const allPosts = await getSortedPosts();

	const items = await Promise.all(
		allPosts.map(async (post) => {
			const { remarkPluginFrontmatter } = await post.render();
			const relativePath = url(`/posts/${post.slug}/`);
			const absoluteUrl = new URL(relativePath, siteOrigin).toString();
			const description = (post.data.description || "").trim();
			const excerpt = String(remarkPluginFrontmatter.excerpt || "").trim();

			return {
				slug: post.slug,
				title: post.data.title,
				description: description || excerpt,
				excerpt,
				published: formatDateYMD(post.data.published),
				publishedIso: post.data.published.toISOString(),
				updated: post.data.updated ? formatDateYMD(post.data.updated) : null,
				category: post.data.category || null,
				tags: post.data.tags || [],
				lang: post.data.lang || siteConfig.lang,
				words: Number(remarkPluginFrontmatter.words || 0),
				minutes: Number(remarkPluginFrontmatter.minutes || 1),
				syncToMain: post.data.syncToMain !== false,
				pinOnMain: post.data.pinOnMain === true,
				path: relativePath,
				url: absoluteUrl,
			};
		}),
	);

	// Sort with pinned main-site posts first while preserving newest-first order
	const syncedPosts = items
		.filter((item) => item.syncToMain)
		.sort((a, b) => {
			if (a.pinOnMain !== b.pinOnMain) return a.pinOnMain ? -1 : 1;
			return a.publishedIso > b.publishedIso ? -1 : 1;
		});

	const payload = {
		version: 1,
		site: siteOrigin,
		mainSite: MAIN_SITE,
		title: siteConfig.title,
		subtitle: siteConfig.subtitle,
		generatedAt: new Date().toISOString(),
		total: items.length,
		posts: syncedPosts,
	};

	return new Response(JSON.stringify(payload, null, 2), {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Access-Control-Allow-Origin": "*",
			"Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
		},
	});
}
