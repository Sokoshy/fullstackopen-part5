// import { useState } from 'react'
import { useNavigate } from 'react-router-dom'


const Blog = ({ blog, addLike, removeBlog, user }) => {
  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    // border: 'solid',
    // borderwidth: 1,
    marginbottom: 5,
  }
  // const [visible, setVisible] = useState(false)
  const navigate = useNavigate()

  if(!blog) {
    return null
  }

  //   const showWhenVisible = { display: visible ? '' : 'none' }
  //
  //   const toggleVisibility = () => {
  //     setVisible(!visible)
  //   }

  const removeBtn = () => {
    return (
      <button onClick={() => {
        if (window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
          removeBlog(blog)
          navigate('/')
        }
      }}>remove</button>
    )
  }

  return (
    <div className='blog' style={blogStyle}>
      <div style={{ marginBottom: 20 }}>
        <span className='blog-title'>{blog.title}</span> <span>{blog.author}</span>
        {/* {!visible && <button onClick={toggleVisibility}>view</button>}
        {visible && <button onClick={toggleVisibility}>hide</button>}*/}
      </div>
      {/* <div style={showWhenVisible}>*/}
      <a href={blog.url} target='_blank' rel="noopener noreferrer">{blog.url}</a>
      <p>{blog.likes} {user && <button onClick={() => addLike(blog)}>like</button>}</p>
      <p>{blog.user.name}</p>
      {user?.username && blog.user.username === user.username && removeBtn()}
      {/* </div>*/}
    </div>
  )
}

export default Blog
