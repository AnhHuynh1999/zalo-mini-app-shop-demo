import raw from "../data/catalog.json";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  salePrice?: number;
  sizes: string[];
  colors: string[];
  description: string;
  image: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Banner {
  title: string;
  subtitle: string;
  bg: string;
  fg: string;
}

export interface Catalog {
  shop: { name: string; giftWrapPrice: number; sizeGuide: string };
  categories: Category[];
  products: Product[];
  banners: Banner[];
}

export const catalog = raw as Catalog;

export const findProduct = (id: string) =>
  catalog.products.find((p) => p.id === id);
