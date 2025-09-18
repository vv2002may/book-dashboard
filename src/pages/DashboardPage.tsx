import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBooks, deleteBook, getGenres } from '../services/books'
import type { Book } from '../types/book'
import {
  Box,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Toolbar,
  TextField,
  InputAdornment,
  MenuItem,
  Button,
  CircularProgress,
  TableSortLabel,
  IconButton,
  Tooltip
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import ThemeToggle from '../components/ThemeToggle'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'

import { useSnackbar } from 'notistack'
import BookFormDialog from '../ui/BookFormDialog'
import DeleteConfirmDialog from '../ui/DeleteConfirmDialog'
import { useSearchParams } from 'react-router-dom'
import { useDebounce } from '../hooks/useDebounce'

const statuses = ['Available', 'Issued']

const TruncatedCell = ({ text, maxLength = 30 }: { text: string; maxLength?: number }) => {
  const safeText = text ? String(text).trim() : 'N/A'
  const shouldTruncate = safeText.length > maxLength
  const displayText = shouldTruncate ? safeText.substring(0, maxLength) + '...' : safeText
  
  return shouldTruncate ? (
    <Tooltip title={safeText} placement="top" arrow>
      <span style={{ cursor: 'help' }}>{displayText}</span>
    </Tooltip>
  ) : (
    <span>{displayText}</span>
  )
}

const SafeYear = ({ year }: { year: number | string | null | undefined }) => {
  if (!year) return <span style={{ color: '#999' }}>N/A</span>
  const yearNum = Number(year)
  if (isNaN(yearNum) || yearNum < 1000 || yearNum > 2100) {
    return <span style={{ color: '#f44336' }} title="Invalid year">Invalid</span>
  }
  return <span>{yearNum}</span>
}

export default function DashboardPage() {
  const { enqueueSnackbar } = useSnackbar()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [genre, setGenre] = useState(searchParams.get('genre') || '')
  const [status, setStatus] = useState(searchParams.get('status') || '')
  const [page, setPage] = useState(Number(searchParams.get('page') || 0))
  const [rowsPerPage] = useState(10)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Book | null>(null)
  const [sortBy, setSortBy] = useState<keyof Book | ''>((searchParams.get('sortBy') as keyof Book) || '')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>((searchParams.get('order') as 'asc' | 'desc') || 'asc')
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null)
  


  const debouncedSearch = useDebounce(search, 500)

  useEffect(() => {
    const next = new URLSearchParams()
    if (search) next.set('q', search)
    if (genre) next.set('genre', genre)
    if (status) next.set('status', status)
    if (sortBy) next.set('sortBy', String(sortBy))
    if (sortOrder) next.set('order', sortOrder)
    if (page) next.set('page', String(page))
    setSearchParams(next, { replace: true })
  }, [search, genre, status, sortBy, sortOrder, page, rowsPerPage, setSearchParams])

  const { data, isLoading } = useQuery({
    queryKey: ['books', { search: debouncedSearch, genre, status, page, rowsPerPage, sortBy, sortOrder }],
    queryFn: () =>
      getBooks({
        q: debouncedSearch || undefined,
        genre: genre || undefined,
        status: status || undefined,
        page: page + 1,
        pageSize: rowsPerPage,
        sortBy: sortBy || undefined,
        sortOrder
      })
  })

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteBook(id),
    onSuccess: () => {
      enqueueSnackbar('Book deleted', { variant: 'success' })
      queryClient.invalidateQueries({ queryKey: ['books'] })
      queryClient.invalidateQueries({ queryKey: ['genres'] })
    },
    onError: () => enqueueSnackbar('Failed to delete', { variant: 'error' })
  })

  const items = data?.items ?? []
  const total = data?.total ?? 0

  const { data: genreList } = useQuery({
    queryKey: ['genres'],
    queryFn: getGenres,
    staleTime: 5 * 60 * 1000
  })

  useEffect(() => {
    if (genre && genreList && !genreList.includes(genre)) {
      setGenre('')
      setPage(0)
    }
  }, [genreList, genre])

  const handleDelete = (id: string) => {
    deleteMut.mutate(id)
  }

  return (
    <Container maxWidth={false} sx={{ py: 4 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h5">Book Management</Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <ThemeToggle />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null)
              setDialogOpen(true)
            }}
          >
            Add Book
          </Button>
        </Box>
      </Box>



      <Toolbar disableGutters sx={{ gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search by title or author"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />
        <TextField
          select
          size="small"
          label="Genre"
          value={genre}
          onChange={(e) => {
            setGenre(e.target.value)
            setPage(0)
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All</MenuItem>
          {(genreList ?? []).map((g) => (
            <MenuItem key={g} value={g}>{g}</MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(0)
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All</MenuItem>
          {statuses.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Toolbar>

      <Paper>
        <TableContainer>
          <Table size="small" stickyHeader>
            <TableHead sx={{
              '& .MuiTableCell-head': (theme) => ({
                backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[900] : theme.palette.grey[100],
                borderBottom: `1px solid ${theme.palette.divider}`,
                boxShadow: theme.palette.mode === 'dark' ? '0 2px 4px rgba(0,0,0,0.4)' : '0 1px 2px rgba(0,0,0,0.08)',
                position: 'sticky',
                top: 0,
                zIndex: 2
              })
            }}>
              <TableRow>
                <TableCell sx={{ width: 60 }}>#</TableCell>
                <TableCell sortDirection={sortBy === 'title' ? sortOrder : false as any}>
                  <TableSortLabel
                    active={sortBy === 'title'}
                    direction={sortBy === 'title' ? sortOrder : 'asc'}
                    onClick={() => { setSortBy('title'); setSortOrder(sortBy === 'title' && sortOrder === 'asc' ? 'desc' : 'asc') }}
                  >
                    Title
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={sortBy === 'author' ? sortOrder : false as any}>
                  <TableSortLabel
                    active={sortBy === 'author'}
                    direction={sortBy === 'author' ? sortOrder : 'asc'}
                    onClick={() => { setSortBy('author'); setSortOrder(sortBy === 'author' && sortOrder === 'asc' ? 'desc' : 'asc') }}
                  >
                    Author
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={sortBy === 'genre' ? sortOrder : false as any}>
                  <TableSortLabel
                    active={sortBy === 'genre'}
                    direction={sortBy === 'genre' ? sortOrder : 'asc'}
                    onClick={() => { setSortBy('genre'); setSortOrder(sortBy === 'genre' && sortOrder === 'asc' ? 'desc' : 'asc') }}
                  >
                    Genre
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ width: 80 }} sortDirection={sortBy === 'publishedYear' ? sortOrder : false as any}>
                  <TableSortLabel
                    active={sortBy === 'publishedYear'}
                    direction={sortBy === 'publishedYear' ? sortOrder : 'asc'}
                    onClick={() => { setSortBy('publishedYear'); setSortOrder(sortBy === 'publishedYear' && sortOrder === 'asc' ? 'desc' : 'asc') }}
                  >
                    Year
                  </TableSortLabel>
                </TableCell>
                <TableCell sortDirection={sortBy === 'status' ? sortOrder : false as any}>
                  <TableSortLabel
                    active={sortBy === 'status'}
                    direction={sortBy === 'status' ? sortOrder : 'asc'}
                    onClick={() => { setSortBy('status'); setSortOrder(sortBy === 'status' && sortOrder === 'asc' ? 'desc' : 'asc') }}
                  >
                    Status
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ width: 120 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Box py={3} display="flex" justifyContent="center"><CircularProgress size={24} /></Box>
                  </TableCell>
                </TableRow>
              ) : (
                Array.from({ length: rowsPerPage }, (_, idx) => {
                  const book = items[idx]
                  if (book) {
                    return (
                      <TableRow key={book.id} hover>
                        <TableCell sx={{ width: 60 }}>{page * rowsPerPage + idx + 1}</TableCell>
                        <TableCell><TruncatedCell text={book.title} maxLength={40} /></TableCell>
                        <TableCell><TruncatedCell text={book.author} maxLength={25} /></TableCell>
                        <TableCell><TruncatedCell text={book.genre} maxLength={15} /></TableCell>
                        <TableCell sx={{ width: 80 }}><SafeYear year={book.publishedYear} /></TableCell>
                        <TableCell><TruncatedCell text={book.status} maxLength={15} /></TableCell>
                        <TableCell sx={{ width: 120 }} align="right">
                          <Tooltip title="Edit" placement="top" arrow>
                            <IconButton aria-label={`Edit ${book.title}`} size="small" onClick={() => { setEditing(book); setDialogOpen(true) }}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete" placement="top" arrow>
                            <IconButton aria-label={`Delete ${book.title}`} size="small" color="error" onClick={() => setDeleteTarget(book)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    )
                  } else {
                    return (
                      <TableRow key={`empty-${idx}`} sx={{ height: 48 }}>
                        <TableCell sx={{ height: 48, width: 60 }}>&nbsp;</TableCell>
                        <TableCell sx={{ height: 48 }}>{idx === 0 && items.length === 0 ? 'No books found' : ''}</TableCell>
                        <TableCell sx={{ height: 48 }}>&nbsp;</TableCell>
                        <TableCell sx={{ height: 48 }}>&nbsp;</TableCell>
                        <TableCell sx={{ height: 48, width: 80 }}>&nbsp;</TableCell>
                        <TableCell sx={{ height: 48 }}>&nbsp;</TableCell>
                        <TableCell sx={{ height: 48, width: 120 }}>&nbsp;</TableCell>
                      </TableRow>
                    )
                  }
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[]}
        />
      </Paper>

      <BookFormDialog
        open={dialogOpen}
        initial={editing}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false)
          queryClient.invalidateQueries({ queryKey: ['books'] })
        }}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        title={deleteTarget?.title || ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget?.id) handleDelete(deleteTarget.id); setDeleteTarget(null) }}
        loading={deleteMut.isPending}
      />

    </Container>
  )
}


