import { LiteratureLabel } from '@/common/constants/label/literature'
import { NavigationLabel } from '@/common/constants/label/navigation'
import { PostLabel } from '@/common/constants/label/posts'
import { SettingsLabel } from '@/common/constants/label/settings'
import { SongLabel } from '@/common/constants/label/songs'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import { RoutePath } from '@/common/constants/route-path'

export function getSidebarNavAction() {
  return {
    items: [
      { path: RoutePath.HOME, label: NavigationLabel.HOME },
      { path: RoutePath.SONGS, label: SongLabel.TITLE },
      { path: RoutePath.LITERATURE, label: LiteratureLabel.TITLE },
      { path: RoutePath.POSTS, label: PostLabel.TITLE },
      { path: RoutePath.TAXONOMY, label: TaxonomyLabel.TITLE },
      { path: RoutePath.SETTINGS, label: SettingsLabel.TITLE },
    ],
  }
}
