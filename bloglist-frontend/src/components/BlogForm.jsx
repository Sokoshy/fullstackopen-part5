import { useState } from 'react'
import { TextField, Button }  from '@mui/material'

const BlogForm = (props) => {
  const [newBlog, setNewBlog] = useState({ title: '', author: '', url: '' })

  const handleBlogChange = (event) => {
    const { name, value } = event.target
    setNewBlog({ ...newBlog, [name]: value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await props.createBlog(newBlog)
    setNewBlog({ title: '', author: '', url: '' })
  }
  return (
    <>
      <h2>Create new Blog</h2>
      <form onSubmit={handleSubmit} >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 , width: '50%' }}>
          <TextField
            label="title"
            name="title"
            value={newBlog.title}
            onChange={handleBlogChange}
            variant="outlined"
            size="small"
          />
          <TextField
            label="author"
            name="author"
            value={newBlog.author}
            onChange={handleBlogChange}
            variant="outlined"
            size="small"
          />
          <TextField
            label="url"
            name="url"
            value={newBlog.url}
            onChange={handleBlogChange}
            variant="outlined"
            size="small"
          />
        </div>
        <Button type="submit" variant="contained" style={{ marginTop: 10 }}>create</Button>
      </form>
    </>
  )
}

export default BlogForm
