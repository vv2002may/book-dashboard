import { useEffect } from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Stack } from '@mui/material'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Book, BookStatus } from '../types/book'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createBook, updateBook } from '../services/books'
import { useSnackbar } from 'notistack'

interface FormValues {
  title: string
  author: string
  genre: string
  publishedYear: number
  status: 'Available' | 'Issued'
}

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  genre: z.string().min(1, 'Genre is required'),
  publishedYear: z.coerce.number().int().min(1000, 'Invalid year').max(new Date().getFullYear() + 10, 'Year too far in future'),
  status: z.enum(['Available', 'Issued'])
})

export default function BookFormDialog({ open, initial, onClose, onSaved }: {
  open: boolean
  initial: Book | null
  onClose: () => void
  onSaved: () => void
}) {
  const { enqueueSnackbar } = useSnackbar()
  const queryClient = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: initial ?? { title: '', author: '', genre: '', publishedYear: new Date().getFullYear(), status: 'Available' as BookStatus }
  })

  useEffect(() => {
    if (open) {
      reset(initial ?? { title: '', author: '', genre: '', publishedYear: new Date().getFullYear(), status: 'Available' as BookStatus })
    }
  }, [open, initial, reset])

  const createMut = useMutation({
    mutationFn: createBook,
    onSuccess: () => {
      enqueueSnackbar('Book created', { variant: 'success' })
      queryClient.invalidateQueries({ queryKey: ['books'] })
      onSaved()
    },
    onError: () => enqueueSnackbar('Failed to create', { variant: 'error' })
  })

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: string, payload: Book }) => updateBook(id, payload),
    onSuccess: () => {
      enqueueSnackbar('Book updated', { variant: 'success' })
      queryClient.invalidateQueries({ queryKey: ['books'] })
      onSaved()
    },
    onError: () => enqueueSnackbar('Failed to update', { variant: 'error' })
  })

  const onSubmit = (values: FormValues) => {
    const payload: Book = { ...values }
    if (initial?.id) {
      return updateMut.mutate({ id: initial.id, payload })
    }
    return createMut.mutate(payload)
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initial ? 'Edit Book' : 'Add Book'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} pt={1}>
          <TextField label="Title" {...register('title')} error={!!errors.title} helperText={errors.title?.message} />
          <TextField label="Author" {...register('author')} error={!!errors.author} helperText={errors.author?.message} />
          <TextField label="Genre" {...register('genre')} error={!!errors.genre} helperText={errors.genre?.message} />
          <TextField label="Published Year" type="number" {...register('publishedYear')} error={!!errors.publishedYear} helperText={errors.publishedYear?.message} />
          <TextField select label="Status" defaultValue={'Available'} {...register('status')} error={!!errors.status} helperText={errors.status?.message}>
            <MenuItem value="Available">Available</MenuItem>
            <MenuItem value="Issued">Issued</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit(onSubmit as any)} variant="contained" disabled={isSubmitting || createMut.isPending || updateMut.isPending}>Save</Button>
      </DialogActions>
    </Dialog>
  )
}


