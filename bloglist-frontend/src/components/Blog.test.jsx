import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    title: 'Testing React components',
    author: 'Ada Lovelace',
    url: 'https://example.com/testing-react',
    likes: 12,
    user: { name: 'Grace Hopper', username: 'grace' },
  }

  const creator = { name: 'Grace Hopper', username: 'grace' }
  const otherUser = { name: 'Ada Lovelace', username: 'ada' }

  const renderBlog = (user) => render(
    <MemoryRouter>
      <Blog blog={blog} user={user} addLike={vi.fn()} removeBlog={vi.fn()} />
    </MemoryRouter>
  )

  test('shows blog information and likes to unauthenticated users, without buttons', () => {
    renderBlog(null)

    expect(screen.getByText(blog.title)).toBeVisible()
    expect(screen.getByText(`by ${blog.author}`)).toBeVisible()
    expect(screen.getByText(blog.url)).toBeVisible()
    expect(screen.getByText('12')).toBeVisible()
    expect(screen.getByText(`Added by ${blog.user.name}`)).toBeVisible()
    expect(screen.queryByText('like')).not.toBeInTheDocument()
    expect(screen.queryByText('remove')).not.toBeInTheDocument()
  })

  test('treats an omitted user as unauthenticated', () => {
    render(
      <MemoryRouter>
        <Blog blog={blog} addLike={vi.fn()} removeBlog={vi.fn()} />
      </MemoryRouter>
    )

    expect(screen.queryByText('like')).not.toBeInTheDocument()
    expect(screen.queryByText('remove')).not.toBeInTheDocument()
  })

  test('shows only the like button to authenticated non-creators', () => {
    renderBlog(otherUser)

    expect(screen.getByText(blog.title)).toBeVisible()
    expect(screen.getByText('12')).toBeVisible()
    expect(screen.getByText('like')).toBeVisible()
    expect(screen.queryByText('remove')).not.toBeInTheDocument()
  })

  test('shows the like and remove buttons to the creator', () => {
    renderBlog(creator)

    expect(screen.getByText(blog.title)).toBeVisible()
    expect(screen.getByText('like')).toBeVisible()
    expect(screen.getByText('remove')).toBeVisible()
  })
})
