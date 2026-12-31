import { Navigate, Route, Routes } from 'react-router'

import { RoutePath } from '@/common/constants/route-path'
import SessionProvider from '@/components/atoms/session-provider'
import ForgotPasswordClientPage from '@/components/pages/forgot-password/client-page'
import HomeClientPage from '@/components/pages/home/client-page'
import LoginClientPage from '@/components/pages/login/client-page'
import SongClientPage from '@/components/pages/songs/client-page'
import SongFormClientPage from '@/components/pages/song-form/client-page'
import LyricsClientPage from '@/components/pages/lyrics/client-page'
import LiteratureClientPage from '@/components/pages/literature/client-page'
import PostClientPage from '@/components/pages/posts/client-page'
import TaxonomyClientPage from '@/components/pages/taxonomy/client-page'
import ResetPasswordClientPage from '@/components/pages/reset-password/client-page'
import SettingsClientPage from '@/components/pages/settings/client-page'
import AdminLayout from '@/components/templates/admin-layout'
import ProtectedLayout from '@/components/templates/protected-layout'

export default function App() {
  return (
    <SessionProvider>
      <Routes>
        <Route path={RoutePath.LOGIN} element={<LoginClientPage />} />
        <Route path={RoutePath.FORGOT_PASSWORD} element={<ForgotPasswordClientPage />} />
        <Route path={RoutePath.RESET_PASSWORD} element={<ResetPasswordClientPage />} />
        <Route element={<ProtectedLayout />}>
          <Route element={<AdminLayout />}>
            <Route path={RoutePath.HOME} element={<HomeClientPage />} />
            <Route path={RoutePath.SONGS} element={<SongClientPage />} />
            <Route path={RoutePath.SONG_CREATE} element={<SongFormClientPage />} />
            <Route path={RoutePath.SONG_EDIT} element={<SongFormClientPage />} />
            <Route path={RoutePath.SONG_LYRICS} element={<LyricsClientPage />} />
            <Route path={RoutePath.LITERATURE} element={<LiteratureClientPage />} />
            <Route path={RoutePath.POSTS} element={<PostClientPage />} />
            <Route path={RoutePath.TAXONOMY} element={<TaxonomyClientPage />} />
            <Route path={RoutePath.SETTINGS} element={<SettingsClientPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={RoutePath.HOME} replace />} />
      </Routes>
    </SessionProvider>
  )
}
