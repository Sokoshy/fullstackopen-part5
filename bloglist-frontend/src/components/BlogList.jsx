import { Link } from 'react-router-dom'


const BlogList = ({ blogs, user }) => {
  return (
    <>
      <h2>blogs</h2>
      {user && (
        <p>
          {user.name} logged in
        </p>
      )}
      {[...blogs]
        .sort((a, b) => b.likes - a.likes)
        .map((blog) => (
          <li key={blog.id}>
            <Link to={`/blogs/${blog.id}`}><span>{blog.title}</span> by <span>{blog.author}</span></Link>
          </li>
        ))}
      {/* <Blog key={blog.id} blog={blog} addLike={addLike} removeBlog={removeBlog}  canRemove={blog.user.username === user?.username} />*/}
    </>
  )
}

export default BlogList
