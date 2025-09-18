export type BookStatus = "Available" | "Issued"

export interface Book {
  id?: string
  title: string
  author: string
  genre: string
  publishedYear: number
  status: BookStatus
}

export interface PaginatedBooks {
  items: Book[]
  total: number
  page: number
  pageSize: number
}


