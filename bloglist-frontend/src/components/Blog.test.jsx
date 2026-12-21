import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    title: 'Testing React components',
    author: 'Ada Lovelace',
    url: 'https://example.com/testing-react',
    likes: 12,
    user: { name: 'Grace Hopper' },
  }

  test('renders the title and author and hides the details by default', () => {
    render(<Blog blog={blog} />)

    expect(screen.getByText(blog.title)).toBeVisible()
    expect(screen.getByText(blog.author)).toBeVisible()
    expect(screen.getByText(blog.url)).not.toBeVisible()
    expect(screen.getByText('12')).not.toBeVisible()
  })

  test('shows the URL and likes after clicking the view button', async () => {
    const user = userEvent.setup()
    render(<Blog blog={blog} />)

    await user.click(screen.getByText('view'))

    expect(screen.getByText(blog.url)).toBeVisible()
    expect(screen.getByText('12')).toBeVisible()
  })

  test('calls the like handler twice when the like button is clicked twice', async () => {
    const user = userEvent.setup()
    const addLike = vi.fn()
    render(<Blog blog={blog} addLike={addLike} />)

    await user.click(screen.getByText('view'))
    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)

    expect(addLike.mock.calls).toHaveLength(2)
  })
})
