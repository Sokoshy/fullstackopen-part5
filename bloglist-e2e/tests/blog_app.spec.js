const { test, expect, beforeEach, describe } = require('@playwright/test')
const { createBlog, loginWith } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: {
        name: 'Alice Martin',
        username: 'alice',
        password: 'secret',
      },
    })
    await page.goto('/')
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'alice', 'secret')

      await expect(page.getByText('Alice Martin logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'alice', 'wrong')

      await expect(page.getByText('Wrong username or password')).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'alice', 'secret')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'A blog created by Playwright', 'Test Author', 'https://example.com')

      await expect(page.getByText('A blog created by Playwright', { exact: true })).toBeVisible()
      await expect(page.getByText('Test Author', { exact: true })).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, 'A blog to like', 'Test Author', 'https://example.com/like')
      await page.getByText('A blog to like', { exact: true }).click()

      const likes = page.locator('p').filter({
        has: page.getByRole('button', { name: 'like' }),
      })

      await expect(likes).toContainText('0')
      await page.getByRole('button', { name: 'like' }).click()
      await expect(likes).toContainText('1')
    })

    test('the creator can delete the blog', async ({ page }) => {
      const title = 'A blog to delete'
      const author = 'Test Author'

      await createBlog(page, title, author, 'https://example.com/delete')
      await page.getByText(title, { exact: true }).click()

      page.on('dialog', async (dialog) => {
        expect(dialog.type()).toBe('confirm')
        expect(dialog.message()).toBe(`Remove blog ${title} by ${author}`)
        await dialog.accept()
      })

      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page.getByText(title, { exact: true })).toHaveCount(0)
      await expect(page.getByText(author, { exact: true })).toHaveCount(0)
    })

    test('only the creator sees the remove button', async ({ page, request }) => {
      const title = 'A blog with restricted removal'

      await createBlog(page, title, 'Test Author', 'https://example.com/permissions')
      await page.getByText(title, { exact: true }).click()
      await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await request.post('/api/users', {
        data: {
          name: 'Bob Builder',
          username: 'bob',
          password: 'secret',
        },
      })
      await loginWith(page, 'bob', 'secret')

      await page.getByText(title, { exact: true }).click()
      await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    // kept for later: sorting blogs by likes is not tested in 5.28
    // test('blogs are ordered by number of likes', async ({ page }) => {
    //   const blogs = [
    //     { title: 'Blog A', author: 'Author A', url: 'https://example.com/a', likes: 3 },
    //     { title: 'Blog B', author: 'Author B', url: 'https://example.com/b', likes: 4 },
    //     { title: 'Blog C', author: 'Author C', url: 'https://example.com/c', likes: 1 },
    //   ]
    //
    //   for (const blog of blogs) {
    //     await createBlog(page, blog.title, blog.author, blog.url)
    //
    //     const blogElement = page.locator('.blog').filter({
    //       has: page.getByText(blog.title, { exact: true }),
    //     })
    //     const likeButton = blogElement.getByRole('button', { name: 'like' })
    //
    //     await blogElement.getByRole('button', { name: 'view' }).click()
    //
    //     const likes = blogElement.locator('p').filter({
    //       has: page.getByRole('button', { name: 'like' }),
    //     })
    //
    //     for (let count = 1; count <= blog.likes; count++) {
    //       await likeButton.click()
    //       await expect(likes).toContainText(String(count))
    //     }
    //   }
    //
    //   await expect(page.locator('.blog-title')).toHaveText([
    //     'Blog B',
    //     'Blog A',
    //     'Blog C',
    //   ])
    // })
  })
})
