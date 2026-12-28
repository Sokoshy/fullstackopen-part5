import { useState, useEffect } from 'react'
import {
  Routes, Route, Link, useNavigate, useMatch
} from 'react-router-dom'
import { Container, Toolbar, AppBar, Button, Box, Typography } from '@mui/material'
import Blog from './components/Blog'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'
import Login from './components/Login'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [notification, setNotification] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(blogs))
  }, [])

  useEffect(() => {
    const loggedUserJson = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJson) {
      const user = JSON.parse(loggedUserJson)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const addBlog = async (blog) => {
    try {
      const createdBlog = await blogService.create(blog)
      // Note to self: `blogs` is only a snapshot taken at render time, so two
      // updates in the same batch would both start from it and the second would
      // erase the first. `prev` is the real current list when React applies the
      // update: updates are queued (first in, first out), and each one is given
      // the result of the previous one instead of the stale snapshot.
      setBlogs(prev => prev.concat(createdBlog))

      setNotification({
        text: `A new blog ${blog.title} by ${blog.author} added`, type: 'success'
      })
      setTimeout(() => {
        setNotification( null)
      }, 5000)
      navigate('/')
    } catch (err) {
      setNotification({
        text: err.response?.data?.error ?? 'Something went wrong', type: 'error'
      })
      setTimeout(() => {
        setNotification(null)
      }, 5000)
    }
  }

  const addLike = async (blog) => {
    try {
      const updateBlog = await blogService.update(blog.id, { ...blog, likes: blog.likes + 1 })
      setBlogs(prev => prev.map(b => b.id === updateBlog.id ? { ...b , likes: updateBlog.likes } : b))
    } catch (err) {
      setNotification({ text: err.response?.data?.error ?? 'Something went wrong', type: 'error' })
      setTimeout(() => {
        setNotification(null)
      }, 5000)
    }
  }

  const removeBlog = async (blog) => {
    try {
      await blogService.deleteBlog(blog.id)
      setBlogs(prev => prev.filter(b => b.id !== blog.id ))
    } catch (err) {
      const status = err.response?.status
      const message =
        status === 401 ? 'only the creator can delete this blog'
          : status === 404 ? 'this blog no longer exists'
            : (err.response?.data?.error ?? 'Something went wrong')
      setNotification({  text: message, type: 'error' })
      setTimeout(() => {
        setNotification(null)
      }, 5000)
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const user = await loginService.login({ username, password })

      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
      setUsername('')
      setPassword('')
      navigate('/')
    } catch {
      setNotification({ text: 'Wrong username or password', type: 'error' })
      setTimeout(() => {
        setNotification(null)
      }, 5000)
    }
  }

  const match = useMatch('/blogs/:id')

  const blog = match
    ? blogs.find(blog => blog.id === match.params.id)
    : null

  // console.log(blog)

  const style = { '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }

  return (
    <Container>

      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Blog App
            </Typography>
            <Button color='inherit' component={Link} to="/" sx={style}>Blogs</Button>

            {user &&
            <Button color='inherit' component={Link} to="/create" sx={style}>New blogs</Button>
            }
            {!user &&
            <Button color='inherit' component={Link} to="/login" sx={style}>Login</Button>
            }
            {user &&
              <Button color='inherit' onClick={() => {
                window.localStorage.removeItem('loggedBlogappUser')
                blogService.setToken(null)
                setUser(null)
                navigate('/')
              }}
              sx={style}>Logout</Button>}
          </Toolbar>
        </AppBar>
      </Box>

      <Notification notification={notification} />

      <Routes>
        <Route path='/blogs/:id' element={
          <Blog blog={blog} addLike={addLike} removeBlog={removeBlog} user={user} /> //canRemove={blog.user.username === user?.username}/>
        } />
        <Route path='/login' element={<Login
          handleLogin={handleLogin}
          value={{ username, password }}
          state={{ setUsername: setUsername, setPassword: setPassword }}
        />} />
        <Route path='/' element={<BlogList blogs={blogs} user={user} />} />
        <Route path='/create' element={<BlogForm createBlog={addBlog} />} />
      </Routes>
    </Container>
  )
}

export default App
