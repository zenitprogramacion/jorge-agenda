export type CategorySlug = 'work' | 'social' | 'personal' | 'urgent';

export interface Category {
  id: number;
  name: string;
  slug: CategorySlug;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string | null;
  /** Wall-clock local datetime: YYYY-MM-DDTHH:mm:ss */
  startAt: string;
  /** Wall-clock local datetime: YYYY-MM-DDTHH:mm:ss */
  endAt: string;
  allDay: boolean;
  location: string | null;
  categoryId: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventInput {
  title: string;
  description?: string | null;
  startAt: string;
  endAt: string;
  allDay?: boolean;
  location?: string | null;
  categoryId: number;
}

export interface EventWithCategory extends EventItem {
  categorySlug: CategorySlug;
  categoryColor: string;
  categoryName: string;
}
