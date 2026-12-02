export const adminResources = ['categories', 'schools', 'products', 'projects', 'locations', 'posts', 'site-content'] as const
export type AdminResource = (typeof adminResources)[number]
