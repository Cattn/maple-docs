<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';

const { page } = useData();
const link = computed(() => {
	const path = page.value.relativePath;
	return path === 'index.md' ? '/llms.txt' : `/${path}`;
});
</script>

<template>
	<a class="llms-link" :href="link" target="_blank">llms.txt</a>
</template>

<style scoped>
.llms-link {
	display: block;
	width: fit-content;
	color: var(--vp-c-text-3);
	font-size: 0.75rem;
	line-height: 1.25rem;
	transition: color 0.2s;
}

.llms-link:hover {
	color: var(--vp-c-brand-1);
}

.in-aside {
	margin: 1rem 0 0 1rem;
}

.in-footer {
	margin-bottom: 1.5rem;
}

@media (width >= 1280px) {
	.in-footer {
		display: none;
	}
}
</style>
