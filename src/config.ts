import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "shiori.",
	subtitle: "手记 · DannyFeng.top",
	lang: "zh_CN",
	themeColor: {
		hue: 350, // Shiori rose-berry (#b85073); visitors can still customize via hue slider
		fixed: false,
	},
	banner: {
		enable: false,
		src: "assets/images/demo-banner.png",
		position: "center",
		credit: {
			enable: false,
			text: "",
			url: "",
		},
	},
	toc: {
		enable: true,
		depth: 2,
	},
	favicon: [
		{
			src: "/shiori/flower.svg",
		},
	],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.Archive,
		LinkPreset.About,
		{
			name: "DannyFeng.top",
			url: "https://dannyfeng.top",
			external: true,
		},
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/shiori/smile.webp",
	name: "Ryo Feng",
	bio: "DannyFeng.top 的手记子站，记录软件开发、界面设计与日常随笔。",
	links: [
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/RyoShiori",
		},
		{
			name: "X",
			icon: "fa6-brands:x-twitter",
			url: "https://x.com/RyouShiori",
		},
		{
			name: "哔哩哔哩",
			icon: "fa6-brands:bilibili",
			url: "https://space.bilibili.com/77079756",
		},
		{
			name: "Discord",
			icon: "fa6-brands:discord",
			url: "https://discord.com/users/1175287842814033952",
		},
		{
			name: "Email",
			icon: "fa6-regular:envelope",
			url: "mailto:hi@DannyFeng.top",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	theme: "github-dark",
};
