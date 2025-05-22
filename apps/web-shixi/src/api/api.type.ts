export interface Pagenation {
  page: number;
  pageSize: number;
  total: number;
}

export interface PagenationList<T> {
  list: T[];
  pagenation: Pagenation;
}
