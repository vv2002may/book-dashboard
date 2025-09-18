import axios from "axios"

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL as string | undefined
) || "http://localhost:4000"

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
})


