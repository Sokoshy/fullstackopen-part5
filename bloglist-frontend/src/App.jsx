import { useState, useEffect } from 'react'
import {
  Routes, Route, Link, useNavigate, useMatch
} from 'react-router-dom'
import Blog from './components/Blog'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'
import Login from './components/Login'
import BlogForm from './components/BlogForm'
// import Togglable from './components/Togglable'
import BlogList from './components/BlogList'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [notice, setNotice] = useState({ variant: null, message: null })
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  // const blogFormRef = useRef()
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
      // blogFormRef.current.toggleVisibility()

      setNotice({ variant: 'success', message: `A new blog ${blog.title} by ${blog.author} added` })
      setTimeout(() => {
        setNotice({ variant: null, message: null })
      }, 5000)
      navigate('/')
    } catch (err) {
      setNotice({ variant: 'error', message: err.response?.data?.error ?? 'Something went wrong' })
      setTimeout(() => {
        setNotice({ variant: null, message: null })
      }, 5000)
    }
  }

  const addLike = async (blog) => {
    try {
      const updateBlog = await blogService.update(blog.id, { ...blog, likes: blog.likes + 1 })
      setBlogs(prev => prev.map(b => b.id === updateBlog.id ? { ...b , likes: updateBlog.likes } : b))
    } catch (err) {
      setNotice({ variant: 'error', message: err.response?.data?.error ?? 'Something went wrong' })
      setTimeout(() => {
        setNotice({ variant: null, message: null })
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
      setNotice({ variant: 'error', message: message })
      setTimeout(() => {
        setNotice({ variant: null, message: null })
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
      setNotice({ variant: 'error', message: 'Wrong username or password' } )
      setTimeout(() => {
        setNotice({ variant: null, message: null })
      }, 5000)
    }
  }

  // const blogForm = () => (
  //   <Togglable buttonLabel='create new blog' ref={blogFormRef}>
  //     <BlogForm createBlog={addBlog} />
  //   </Togglable>
  // )

  const match = useMatch('/blogs/:id')

  const blog = match
    ? blogs.find(blog => blog.id === match.params.id)
    : null

  // console.log(blog)

  const padding = {
    padding: 5,
  }

  return (
    <div>
      <div>
        <Link style={padding} to="/">blogs</Link>
        {user && <Link style={padding} to="/create">new blogs</Link>}
        {!user && <Link style={padding} to="/login">login</Link>}
        {user && <button
          onClick={() => {
            window.localStorage.removeItem('loggedBlogappUser')
            blogService.setToken(null)
            setUser(null)
            navigate('/')
          }}
        >
          logout
        </button>}
      </div>

      <Notification variant={notice.variant} message={notice.message} />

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
    </div>
  )
}

export default App
