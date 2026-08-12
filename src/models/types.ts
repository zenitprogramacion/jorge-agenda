export type CategorySlug = string;

export interface Category {
  id: number;
  name: string;
  slug: CategorySlug;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput {
  name: string;
  color: string;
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
  categoryId: number | null;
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
  categoryId?: number | null;
}

export interface EventWithCategory extends EventItem {
  categorySlug: CategorySlug | null;
  categoryColor: string;
  categoryName: string;
}
