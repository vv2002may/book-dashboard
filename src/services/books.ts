import { apiClient } from "../lib/api";
import type { Book } from "../types/book";

export interface GetBooksParams {
  q?: string
  genre?: string
  status?: string
  page?: number
  pageSize?: number
  sortBy?: keyof Book
  sortOrder?: 'asc' | 'desc'
}

export async function getBooks(params: GetBooksParams = {}) {
  const { q, genre, status, page = 1, pageSize = 10, sortBy, sortOrder } = params
  const searchParams = new URLSearchParams()
  if (q) searchParams.set("q", q)
  if (genre) searchParams.set("genre", genre)
  if (status) searchParams.set("status", status)
  const startIndex = (page - 1) * pageSize
  searchParams.set("_start", String(startIndex))
  searchParams.set("_limit", String(pageSize))
  if (sortBy) searchParams.set("_sort", String(sortBy))
  if (sortOrder) searchParams.set("_order", sortOrder)

  const response = await apiClient.get<Book[]>(`/books?${searchParams.toString()}`)
  if (q) {
    const allParams = new URLSearchParams()
    if (genre) allParams.set("genre", genre)
    if (status) allParams.set("status", status)
    if (sortBy) allParams.set("_sort", String(sortBy))
    if (sortOrder) allParams.set("_order", sortOrder)
    const allResp = await apiClient.get<Book[]>(`/books?${allParams.toString()}`)
    const term = q.toLowerCase()
    const filtered = allResp.data.filter(b =>
      b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)
    )
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return { items: filtered.slice(start, end), total: filtered.length }
  }
  let total = Number(response.headers["x-total-count"]) || 0
  if (!total) {
    const countParams = new URLSearchParams()
    if (genre) countParams.set("genre", genre)
    if (status) countParams.set("status", status)
    if (sortBy) countParams.set("_sort", String(sortBy))
    if (sortOrder) countParams.set("_order", sortOrder)
    const all = await apiClient.get<Book[]>(`/books?${countParams.toString()}`)
    total = all.data.length
  }
  return { items: response.data, total }
}

export async function createBook(payload: Book) {
  const response = await apiClient.post<Book>("/books", payload)
  return response.data
}

export async function updateBook(id: string, payload: Book) {
  const response = await apiClient.put<Book>(`/books/${id}`, payload)
  return response.data
}

export async function deleteBook(id: string) {
  await apiClient.delete(`/books/${id}`)
}

export async function getGenres(): Promise<string[]> {
  const resp = await apiClient.get<Book[]>(`/books`)
  const unique = Array.from(new Set(resp.data.map(b => b.genre))).filter(Boolean).sort()
  return unique
}


