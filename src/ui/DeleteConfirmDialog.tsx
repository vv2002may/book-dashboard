import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, CircularProgress } from '@mui/material'

export default function DeleteConfirmDialog({
  open,
  title,
  onCancel,
  onConfirm,
  loading
}: {
  open: boolean
  title: string
  onCancel: () => void
  onConfirm: () => void
  loading: boolean
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onCancel}>
      <DialogTitle>Delete “{title}”?</DialogTitle>
      <DialogContent>
        <Typography variant="body2">This action cannot be undone.</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button color="error" variant="contained" onClick={onConfirm} disabled={loading} startIcon={loading ? <CircularProgress size={16} /> : undefined}>
          {loading ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}


