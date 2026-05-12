export interface CustomizationOption {
  id: number;
  name: string;
  price_modifier: number;
}

export interface CustomizationGroup {
  id: number;
  name: string;
  required: boolean;
  max_selections: number;
  options: CustomizationOption[];
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  image_url: string | null;
  customization_groups: CustomizationGroup[];
}

export interface Category {
  id: number;
  name: string;
  sort_order: number;
}

export interface Restaurant {
  id: string;
  name: string;
  table_id: string;
}

export interface MenuResponse {
  restaurant: Restaurant;
  categories: Category[];
  items: MenuItem[];
}
