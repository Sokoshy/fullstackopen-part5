import { useState } from 'react'

const Blog = ({ blog, addLike, removeBlog, canRemove }) => {
  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5,
  }
  const [visible, setVisible] = useState(false)

  const showWhenVisible = { display: visible ? '' : 'none' }

  const toggleVisibility = () => {
    setVisible(!visible)
  }

  const removeBtn = () => {
    return (
      <button onClick={() => {
        if(window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) removeBlog(blog)
      }}>remove</button>
    )
  }

  return (
    <div className='blog' style={blogStyle}>
      <div>
        <span className='blog-title'>{blog.title}</span> <span>{blog.author}</span>
        {!visible && <button onClick={toggleVisibility}>view</button>}
        {visible && <button onClick={toggleVisibility}>hide</button>}
      </div>
      <div style={showWhenVisible}>
        <p>{blog.url}</p>
        <p>{blog.likes} <button onClick={() => addLike(blog)}>like</button></p>
        <p>{blog.user.name}</p>
        {canRemove && removeBtn()}
      </div>
    </div>
  )
}

export default Blog
