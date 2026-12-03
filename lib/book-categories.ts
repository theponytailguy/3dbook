import type {Book} from '@/lib/books-data';

export interface BookCategoryDefinition {
  name: Book['category'];
  slug: string;
  description: string;
  coverImage: string;
}

export const BOOK_CATEGORIES: BookCategoryDefinition[] = [
  {
    name: 'Architecture',
    slug: 'architecture',
    coverImage: '/category-covers/architecture.png',
    description:
      'Spatial ideas, structural studies, and the materials that shape the built world.',
  },
  {
    name: 'Natural History',
    slug: 'natural-history',
    coverImage: '/category-covers/natural-history.png',
    description:
      'Field observations and illustrated records of plants, animals, and natural systems.',
  },
  {
    name: 'Science',
    slug: 'science',
    coverImage: '/category-covers/science.png',
    description:
      'Foundational works exploring the principles and discoveries of the natural sciences.',
  },
  {
    name: 'Typography',
    slug: 'typography',
    coverImage: '/category-covers/typography.png',
    description:
      'Type specimens, lettering systems, and the craft of making language visible.',
  },
  {
    name: 'Cartography',
    slug: 'cartography',
    coverImage: '/category-covers/cartography.png',
    description:
      'Maps, atlases, and visual records of how people understand the world.',
  },
  {
    name: 'Horology',
    slug: 'horology',
    coverImage: '/category-covers/horology.png',
    description:
      'The history, mechanics, and design of clocks, watches, and timekeeping.',
  },
  {
    name: 'Custom Embed',
    slug: 'custom-embed',
    coverImage: '/category-covers/custom-embed.png',
    description:
      'Interactive editions and external flipbooks preserved in the reading room.',
  },
];

export function getBookCategory(slug: string) {
  return BOOK_CATEGORIES.find((category) => category.slug === slug) ?? null;
}
