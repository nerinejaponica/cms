import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { RelationsLabel } from '@/common/constants/label/relations'
import ChoiceSearch from '@/components/molecules/choice-search'

function renderSearch(names: string[], checked: string[] = []) {
  const choices = names.map((label, id) => ({
    id,
    label,
    checked: checked.includes(label),
    onChange: () => {},
  }))
  render(
    <ChoiceSearch
      legend={RelationsLabel.ARTISTS}
      emptyProps={{ hidden: true }}
      choices={choices}
    />,
  )
  return screen.getByRole('searchbox')
}

const manyNames = [...Array.from({ length: 9 }, (_, index) => `Rai ${index}`), 'Ai']

test('puts the exact name first and says how many more there are', async () => {
  const search = renderSearch(manyNames)

  await userEvent.type(search, 'ai')

  expect(screen.getAllByRole('button')[0]).toHaveTextContent('Ai')
  expect(screen.getByText(`2 ${RelationsLabel.MORE}`)).toBeVisible()
})

test('says when the searched name is already picked', async () => {
  const search = renderSearch(['Aimer'], ['Aimer'])

  await userEvent.type(search, 'aim')

  expect(screen.getByText(RelationsLabel.SELECTED)).toBeVisible()
})
