import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { SongLabel } from '@/common/constants/label/songs'
import SessionProvider from '@/components/atoms/session-provider'
import SongDeleteDialog from '@/components/organisms/song-delete-dialog'
import { mockDeletingSong } from '@tests/components/organisms/__fixtures__'

test('keeps the delete dialog open when it is closed during the request', async () => {
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockReturnValue(new Promise(() => {})))
  const onClose = vi.fn()
  render(
    <MemoryRouter>
      <SessionProvider>
        <SongDeleteDialog song={mockDeletingSong} onClose={onClose} onDeleted={vi.fn()} />
      </SessionProvider>
    </MemoryRouter>,
  )
  const dialog = screen.getByRole('dialog', { name: SongLabel.DELETE_TITLE })
  await userEvent.click(screen.getByRole('button', { name: SongLabel.DELETE }))

  dialog.removeAttribute('open')
  fireEvent(dialog, new Event('close'))

  expect(dialog).toHaveAttribute('open')
  expect(onClose).not.toHaveBeenCalled()
})
