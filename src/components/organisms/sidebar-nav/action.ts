import { IconPath } from '@/common/constants/icon-path'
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
      { path: RoutePath.HOME, label: NavigationLabel.HOME, icon: IconPath.HOME },
      { path: RoutePath.SONGS, label: SongLabel.TITLE, icon: IconPath.SONGS },
      { path: RoutePath.LITERATURE, label: LiteratureLabel.TITLE, icon: IconPath.LITERATURE },
      { path: RoutePath.POSTS, label: PostLabel.TITLE, icon: IconPath.POSTS },
      { path: RoutePath.TAXONOMY, label: TaxonomyLabel.TITLE, icon: IconPath.TAXONOMY },
      { path: RoutePath.SETTINGS, label: SettingsLabel.TITLE, icon: IconPath.SETTINGS },
    ],
  }
}
