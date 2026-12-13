<script lang="ts">
import { onMount } from "svelte";
import I18nKey from "../i18n/i18nKey";
import { i18n } from "../i18n/translation";
import { getPostUrlBySlug } from "../utils/url-utils";

export let tags: string[] = [];
export let categories: string[] = [];
export let sortedPosts: Post[] = [];

const params =
	typeof window !== "undefined"
		? new URLSearchParams(window.location.search)
		: new URLSearchParams();
tags = params.has("tag") ? params.getAll("tag") : [];
categories = params.has("category") ? params.getAll("category") : [];
const uncategorized = params.get("uncategorized");

interface Post {
	slug: string;
	data: {
		title: string;
		tags: string[];
		category?: string | null;
		published: Date;
	};
}

interface Group {
	year: number;
	posts: Post[];
}

let groups: Group[] = [];

function formatDate(date: Date) {
	const month = (date.getMonth() + 1).toString().padStart(2, "0");
	const day = date.getDate().toString().padStart(2, "0");
	return `${month}.${day}`;
}

function formatTag(tagList: string[]) {
	return tagList.map((t) => `#${t}`).join(" ");
}

onMount(() => {
	let filteredPosts: Post[] = sortedPosts;

	if (tags.length > 0) {
		filteredPosts = filteredPosts.filter(
			(post) =>
				Array.isArray(post.data.tags) &&
				post.data.tags.some((tag) => tags.includes(tag)),
		);
	}

	if (categories.length > 0) {
		filteredPosts = filteredPosts.filter(
			(post) => post.data.category && categories.includes(post.data.category),
		);
	}

	if (uncategorized) {
		filteredPosts = filteredPosts.filter((post) => !post.data.category);
	}

	const grouped = filteredPosts.reduce(
		(acc, post) => {
			const year = post.data.published.getFullYear();
			if (!acc[year]) {
				acc[year] = [];
			}
			acc[year].push(post);
			return acc;
		},
		{} as Record<number, Post[]>,
	);

	const groupedPostsArray = Object.keys(grouped).map((yearStr) => ({
		year: Number.parseInt(yearStr, 10),
		posts: grouped[Number.parseInt(yearStr, 10)],
	}));

	groupedPostsArray.sort((a, b) => b.year - a.year);
	groups = groupedPostsArray;
});
</script>

<div class="pt-1 pb-6">
	{#if tags.length > 0 || categories.length > 0 || uncategorized}
		<div class="mb-6 pb-3 border-b border-[var(--rule)] flex items-center justify-between gap-2 text-sm text-50">
			<div>
				{#if categories.length > 0}
					分类：<strong class="text-90 font-medium">{categories.join(", ")}</strong>
				{:else if tags.length > 0}
					标签：<strong class="text-90 font-medium">{tags.map((t) => `#${t}`).join(" ")}</strong>
				{:else if uncategorized}
					<strong class="text-90 font-medium">{i18n(I18nKey.uncategorized)}</strong>
				{/if}
			</div>
			<a href="/archive/" class="text-50 hover:text-90 hover:underline decoration-1 underline-offset-4">查看全部</a>
		</div>
	{/if}

	<div class="flex flex-col gap-8">
		{#each groups as group (group.year)}
			<section>
				<div class="flex items-baseline justify-between pb-2.5 border-b border-[var(--rule)]">
					<h2 class="shiori-mono text-lg font-bold text-90">
						{group.year}
					</h2>
					<span class="shiori-mono text-xs text-50">
						{group.posts.length} {i18n(group.posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount)}
					</span>
				</div>

				<div class="divide-y divide-[var(--rule)]">
					{#each group.posts as post (post.slug)}
						<a
							href={getPostUrlBySlug(post.slug)}
							aria-label={post.data.title}
							class="group flex items-baseline gap-4 py-3.5 hover:bg-[var(--btn-plain-bg-hover)] -mx-2 px-2 rounded-md transition-colors duration-150"
						>
							<span class="shiori-mono text-xs text-50 shrink-0 w-12">
								{formatDate(post.data.published)}
							</span>
							<span class="flex-1 min-w-0 font-medium text-[15px] text-90 group-hover:underline decoration-1 underline-offset-4 truncate">
								{post.data.title}
							</span>
							<span class="hidden md:inline text-xs text-50 shrink-0 max-w-[14rem] truncate">
								{formatTag(post.data.tags)}
							</span>
						</a>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</div>
