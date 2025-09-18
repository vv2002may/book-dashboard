# Book Dashboard

A modern, responsive React + TypeScript dashboard for managing books with a clean and intuitive interface. Built with Vite, React Query, MUI, react-hook-form + zod, and a mock REST API using json-server.

## Features
- **Books Table**: Displays books with pagination, column sorting, global search, and multi-filters (genre, status)
- **Add/Edit Book Dialog**: Modal form with client-side validation using react-hook-form and zod
- **Delete Confirmation**: Safe deletion flow with loading state during request
- **Toast Notifications**: Success/error feedback for user actions
- **Responsive Layout**: Adapts across desktop and mobile devices
- **Sticky Table Header**: Ensures table headers remain visible during scroll
- **URL State Syncing**: All UI states (search, filters, page, sort) are reflected in the URL for sharing and navigation
- **Fixed Table Layout**: Consistent 10-row table display regardless of data count
- **Edge Case Handling**: Robust handling of long text content with truncation and tooltips
- **Dark/Light Theme Toggle**: System preference detection with manual override and persistent storage

## Tech Stack

**Frontend Framework**:
- React 19 + Vite (TypeScript ~5.8.3)

**UI Library**:
- MUI v7.3.2 (@mui/material, @emotion/react)

**State & Data Management**:
- @tanstack/react-query v5.89.0 – for data fetching, caching, mutations
- axios v1.12.2 – HTTP client

**Forms & Validation**:
- react-hook-form v7.62.0 + zod v4.1.9 + @hookform/resolvers

**Routing**:
- react-router-dom v7.9.1 – for URL state synchronization

**Notifications**:
- notistack v3.0.2 – for toast notifications

**Development & Tooling**:
- ESLint v9.35.0 + Prettier
- Concurrently v9.2.1 – run API and app together
- json-server v1.0.0-beta.3 – mock backend on port 4000
- Vite v7.1.6 – dev server and build tool

## Getting Started

### Prerequisites
- Node.js (compatible with npm scripts)
- npm

### Installation & Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Environment Configuration**:
Create a `.env` file at the project root (see `ENV_EXAMPLE.txt` for reference):
```env
VITE_API_BASE_URL=http://localhost:4000
```

3. **Start the application**:

**Option A: Run both services concurrently (recommended)**:
```bash
npm run dev:all
```

**Option B: Run services separately**:
```bash
# Terminal 1: Start the mock API (port 4000)
npm run api

# Terminal 2: Start the web app (port 5173)
npm run dev
```

4. **Access the application**:
- Frontend: http://localhost:5173
- API: http://localhost:4000

## API Documentation

### Base Configuration
- **Base URL**: `VITE_API_BASE_URL` (default: `http://localhost:4000`)
- **Response Headers**: `X-Total-Count` may be absent in json-server beta; the app computes totals as a fallback

### Endpoints
- `GET /books` - Retrieve books with optional query parameters
  - Supports: `q` (search), `_start/_limit` (pagination), `_sort/_order` (sorting), `genre`, `status` (filtering)
- `POST /books` - Create a new book
- `PUT /books/:id` - Update an existing book
- `DELETE /books/:id` - Delete a book
- `GET /genres` - Get list of available genres (dynamically computed)

### Book Data Schema
```typescript
interface Book {
  id: string
  title: string
  author: string
  genre: string
  publishedYear: number
  status: 'Available' | 'Issued'
}
```

### Example Book Object
```json
{
  "id": "1",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "genre": "Fiction",
  "publishedYear": 1925,
  "status": "Available"
}
```

## Available Scripts

### Development
- `npm run dev` – Start Vite dev server (port 5173)
- `npm run api` – Start json-server on port 4000
- `npm run dev:all` – Run API and web app concurrently
- `npm run dev:clean` – Clean ports and start both services

### Build & Deploy
- `npm run build` – Type-check and build for production
- `npm run preview` – Preview production build (port 5173)

### Code Quality
- `npm run lint` – Run ESLint

### Utilities
- `npm run clean-ports` – Kill processes on ports 5173 and 4000

## Troubleshooting

### Port Conflicts
If you encounter "Port already in use" errors:
```bash
# Clean up any processes using the required ports
npm run clean-ports

# Then start the services
npm run dev:all
```

### Common Issues
- **Search not working**: The app uses debounced search with client-side fallback for reliability
- **Genre filter resets**: This is intentional - if the last book in a genre is deleted, the filter automatically resets
- **Empty table rows**: The table maintains a fixed 10-row layout for consistent UI, showing empty rows when there are fewer items

### Development Server Configuration
The Vite config uses `strictPort: true` to ensure consistent port usage (5173) across all environments.

## Testing Strategy (Recommended)

### Unit Tests
- Service functions (search, pagination logic)
- Custom hooks (`useDebounce`)
- Utility functions (text truncation, year validation)

### Component Tests
- `DashboardPage` covering filter/sort/pagination/delete flows
- Form dialogs with validation scenarios
- Edge cases for empty states and error conditions

### Integration Tests
- Full user workflows (add/edit/delete books)
- Filter combinations and URL state syncing
- API integration with mock server

## Production Deployment

### Build Process
```bash
npm run build
```

### Deployment Notes
- Static hosting compatible (Vercel, Netlify, etc.)
- Replace mock API with real backend
- Update `VITE_API_BASE_URL` environment variable
- Ensure proper CORS configuration on production API

## Project Architecture

### Folder Structure
```
src/
├── components/     # Shared UI components
├── hooks/         # Custom React hooks (e.g., useDebounce)
├── lib/           # Utility libraries (API client)
├── pages/         # Page components (DashboardPage)
├── services/      # API service functions
├── types/         # TypeScript type definitions
├── ui/            # Complex/standalone UI modules
└── index.css      # Global styles
```

### Key Design Patterns
- **Component Composition**: Reusable UI components (`BookFormDialog`, `DeleteConfirmDialog`)
- **Custom Hooks**: Logic abstraction (e.g., `useDebounce` for search input)
- **State Colocation**: Data fetching and local state managed via React Query
- **Form Abstraction**: Type-safe forms with `react-hook-form` + `zod`

### Data Flow
1. `DashboardPage` renders main table and controls
2. Filters, pagination, and search params sync to URL via `react-router-dom`
3. `services/books.ts` abstracts API logic using `lib/api.ts` (axios instance)
4. React Query fetches data with dynamic query parameters
5. User actions trigger mutations via React Query
6. Success/failure states show toast notifications

## Key Features in Detail

### Table Functionality
- **Fixed Layout**: Always displays 10 rows for consistent UI, regardless of data count
- **Responsive Columns**: Auto-sizing for content with fixed widths where needed
- **Text Truncation**: Long content is truncated with tooltips showing full text
- **Edge Case Handling**: Robust handling of invalid years, empty data, and long strings
- **Column Sorting**: Click headers to sort by title, author, genre, year, or status

### Search & Filtering
- **Debounced Search**: 500ms delay to reduce API calls
- **Multi-filter Support**: Filter by genre and status simultaneously
- **URL State Persistence**: All filters and search terms are reflected in the URL
- **Dynamic Genre List**: Automatically updates based on available books
- **Global Search**: Search across book titles and authors simultaneously

### Theme & User Experience
- **Dark/Light Mode**: Automatic system preference detection with manual toggle
- **Persistent Preferences**: Theme choice saved to localStorage
- **Smooth Transitions**: Immediate theme switching with page reload for consistency
- **Accessibility**: Proper contrast ratios in both light and dark modes

### Data Validation
- **Form Validation**: Client-side validation using Zod schemas
- **Type Safety**: Full TypeScript coverage for API responses and form data
- **Error Handling**: Comprehensive error states with user-friendly messages

## Performance & Accessibility

### Performance Considerations
- **React Query Caching**: Automatic caching and background updates
- **Debounced Search**: Reduces unnecessary API requests
- **Memoization**: Used for expensive computations in pagination/filtering
- **Optimistic Updates**: Immediate UI feedback for better user experience

### Accessibility Features
- **Keyboard Navigation**: Full keyboard support via MUI components
- **ARIA Labels**: Proper labeling for screen readers
- **Focus Management**: Logical focus flow through interactive elements
- **Tooltips**: Additional context for truncated content

## Browser Support
- Modern browsers with ES2022+ support
- React 19 compatible environments
- TypeScript 5.8+ for development

## Known Limitations
- **json-server Beta**: May lack `X-Total-Count` header; app computes totals locally as fallback
- **Mock Data**: Backend uses json-server for development; replace with real API for production
- **Client-side Filtering**: Search falls back to client-side filtering for reliability

## License

This project is for educational and demonstration purposes.
