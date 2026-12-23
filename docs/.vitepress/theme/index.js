import { h } from 'vue';
import DefaultTheme from 'vitepress/theme-without-fonts';
import LlmsLink from './LlmsLink.vue';
import './style.css';

export default {
	extends: DefaultTheme,
	Layout: () =>
		h(DefaultTheme.Layout, null, {
			'aside-outline-after': () => h(LlmsLink, { class: 'in-aside' }),
			'doc-footer-before': () => h(LlmsLink, { class: 'in-footer' })
		})
};
