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

<div class="card-base px-6 md:px-8 py-6">
	{#if tags.length > 0 || categories.length > 0 || uncategorized}
		<div class="mb-4 pb-3 border-b border-[var(--line-divider)] flex items-center justify-between gap-2 text-sm text-50">
			<div>
				{#if categories.length > 0}
					分类：<strong class="text-90">{categories.join(", ")}</strong>
				{:else if tags.length > 0}
					标签：<strong class="text-90">{tags.map((t) => `#${t}`).join(" ")}</strong>
				{:else if uncategorized}
					<strong class="text-90">{i18n(I18nKey.uncategorized)}</strong>
				{/if}
			</div>
			<a href="/archive/" class="link text-[var(--primary)] font-medium">查看全部</a>
		</div>
	{/if}

	{#each groups as group (group.year)}
		<div>
			<div class="flex flex-row w-full items-center h-[3.5rem]">
				<div class="shiori-mono w-[18%] md:w-[12%] text-xl md:text-2xl font-bold text-right text-90">
					{group.year}
				</div>
				<div class="w-[14%] md:w-[10%]">
					<div class="h-3 w-3 bg-none rounded-full outline outline-[var(--primary)] mx-auto -outline-offset-[2px] z-20 outline-2"></div>
				</div>
				<div class="shiori-mono w-[68%] md:w-[78%] text-left text-xs text-50">
					{group.posts.length} {i18n(group.posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount)}
				</div>
			</div>

			{#each group.posts as post (post.slug)}
				<a
					href={getPostUrlBySlug(post.slug)}
					aria-label={post.data.title}
					class="group btn-plain !block h-11 w-full rounded-xl hover:text-[initial]"
				>
					<div class="flex flex-row justify-start items-center h-full">
						<div class="shiori-mono w-[18%] md:w-[12%] text-xs text-right text-50">
							{formatDate(post.data.published)}
						</div>

						<div class="w-[14%] md:w-[10%] relative dash-line h-full flex items-center">
							<div
								class="mx-auto w-1.5 h-1.5 rounded-full group-hover:h-4 transition-[height,background-color] duration-150 bg-[oklch(0.55_0.04_var(--hue))] group-hover:bg-[var(--primary)] outline outline-4 z-20 outline-[var(--card-bg)] group-hover:outline-[var(--btn-plain-bg-hover)]"
							></div>
						</div>

						<div
							class="w-[68%] md:max-w-[60%] md:w-[60%] text-left font-semibold text-[15px] group-hover:translate-x-1 transition-[transform,color] duration-150 group-hover:text-[var(--primary)] text-90 pr-6 whitespace-nowrap text-ellipsis overflow-hidden"
						>
							{post.data.title}
						</div>

						<div class="hidden md:block md:w-[18%] text-left text-xs whitespace-nowrap text-ellipsis overflow-hidden text-50">
							{formatTag(post.data.tags)}
						</div>
					</div>
				</a>
			{/each}
		</div>
	{/each}
</div>
