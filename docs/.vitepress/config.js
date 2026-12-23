import { defineConfig } from 'vitepress';
import { generatedFiles, writeFiles } from './generate.js';

const sidebar = [
	{
		text: 'Start here',
		items: [
			{ text: 'What are Maple apps?', link: '/' },
			{ text: 'Quick start', link: '/quick-start' }
		]
	},
	{
		text: 'Build',
		items: [
			{ text: 'Connect devices', link: '/devices' },
			{ text: 'Remotes', link: '/remotes' },
			{ text: 'Listening activity', link: '/listening' },
			{ text: 'Sending and receiving songs', link: '/transfers' }
		]
	},
	{
		text: 'Details',
		items: [
			{ text: 'Linking', link: '/linking' },
			{ text: 'Personal tokens', link: '/personal-tokens' },
			{ text: 'Permissions', link: '/permissions' },
			{ text: 'Reference', link: '/reference' }
		]
	}
];

export default defineConfig({
	title: 'Maple docs',
	titleTemplate: ':title · Maple docs',
	description: 'Build apps, speakers and remotes that work with Maple.',
	lang: 'en',
	cleanUrls: true,
	sitemap: { hostname: 'https://docs.maple.music' },
	head: [
		['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
		['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
		['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
		['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
		['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
		[
			'link',
			{
				rel: 'stylesheet',
				href: 'https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&display=swap'
			}
		]
	],
	vite: {
		plugins: [generatedFiles(sidebar)]
	},
	buildEnd: ({ outDir }) => writeFiles(sidebar, outDir),
	themeConfig: {
		logo: '/favicon.svg',
		search: { provider: 'local' },
		outline: { label: 'On this page' },
		docFooter: { prev: 'Previous', next: 'Next' },
		nav: [
			{ text: 'Your apps', link: 'https://play.maple.music/developers' },
			{ text: 'Open Maple', link: 'https://play.maple.music' }
		],
		sidebar
	}
});
