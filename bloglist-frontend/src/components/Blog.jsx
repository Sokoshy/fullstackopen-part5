// import { useState } from 'react'
import { Card, CardContent, Typography, Link, Button, Box } from '@mui/material'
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
      <Button onClick={() => {
        if (window.confirm(`Remove blog ${blog.title} by ${blog.author}`)) {
          removeBlog(blog)
          navigate('/')
        }
      }} variant="outlined" style={{ padding: '2px 4px', color: 'red', borderColor: 'red' }}>remove</Button>
    )
  }

  return (
    <Card style={{ marginTop: 20 }} sx={{ minWidth: 275 }}>
      <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Typography variant='h5'>{blog.title}</Typography>
        <Typography sx={{ color: 'text.secondary' }}>by {blog.author}</Typography>
        <Link href={blog.url} target="_blank" rel="noopener noreferrer" underline="hover" >{blog.url}</Link>
        <Typography sx={{ color: 'text.secondary' }}>Added by {blog.user.name}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography>{blog.likes}</Typography>
          {user && <Button onClick={() => addLike(blog)} variant="outlined" style={{ padding: '2px 4px' }}>like</Button>}
          {user?.username && blog.user.username === user.username && removeBtn()}
        </Box>
      </CardContent>
    </Card>
  )
}

export default Blog
