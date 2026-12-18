import { useState, useEffect, useRef } from "react";
import Blog from "./components/Blog";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";
import Login from "./components/Login";
import BlogForm from "./components/BlogForm";
import Togglable from "./components/Togglable";

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [notice, setNotice] = useState({ variant: null, message: null });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const blogFormRef = useRef();

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(blogs));
  }, []);

  useEffect(() => {
    const loggedUserJson = window.localStorage.getItem("loggedBlogappUser");
    if (loggedUserJson) {
      const user = JSON.parse(loggedUserJson);
      setUser(user);
      blogService.setToken(user.token);
    }
  }, []);

  const addBlog = async (blog) => {
    try {
      const createdBlog = await blogService.create(blog)
      // Note to self: `blogs` is only a snapshot taken at render time, so two
      // updates in the same batch would both start from it and the second would
      // erase the first. `prev` is the real current list when React applies the
      // update: updates are queued (first in, first out), and each one is given
      // the result of the previous one instead of the stale snapshot.
      setBlogs(prev => prev.concat(createdBlog))
      blogFormRef.current.toggleVisibility();

      setNotice({ variant: "success", message: `A new blog ${blog.title} by ${blog.author} added` });
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
    } catch (err) {
      setNotice({ variant: "error", message: err.response?.data?.error ?? "Something went wrong" });
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
    }
  }

  const addLike = async (blog) => {
    try {
      const updateBlog = await blogService.update(blog.id, {...blog, likes: blog.likes + 1})
      setBlogs(prev => prev.map(b => b.id === updateBlog.id ? {...b , likes: updateBlog.likes} : b))
    } catch (err) {
      setNotice({ variant: "error", message: err.response?.data?.error ?? "Something went wrong" });
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
    }
  }

  const removeBlog = async (blog) => {
    try {
      await blogService.deleteBlog(blog.id);
      setBlogs(prev => prev.filter(b => b.id !== blog.id ))
    } catch (err) {
      const status = err.response?.status
      const message =
        status === 401 ? "only the creator can delete this blog"
        : status === 404 ? "this blog no longer exists"
        : (err.response?.data?.error ?? "Something went wrong")
      setNotice({ variant: "error", message: message });
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const user = await loginService.login({ username, password });

      window.localStorage.setItem("loggedBlogappUser", JSON.stringify(user));
      blogService.setToken(user.token);
      setUser(user);
      setUsername("");
      setPassword("");
    } catch {
      setNotice({ variant: "error", message: "Wrong username or password" } );
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
    }
  };

  const blogForm = () => (
    <Togglable buttonLabel='create new blog' ref={blogFormRef}>
      <BlogForm createBlog={addBlog} />
    </Togglable>
  )

  return (
    <div>
      <Notification variant={notice.variant} message={notice.message} />
      {!user && (
        <Login
          handleLogin={handleLogin}
          value={{ username, password }}
          state={{ setUsername: setUsername, setPassword: setPassword }}
        />
      )}
      {user && (
        <>
          <h2>blogs</h2>
          <p>
            {user.name} logged in
            <button
              onClick={() => {
                window.localStorage.removeItem("loggedBlogappUser");
                blogService.setToken(null);
                setUser(null);
              }}
            >
              logout
            </button>
          </p>
          {blogForm()}
          {[...blogs]
            .sort((a, b) => b.likes - a.likes)
            .map((blog) => (
              <Blog key={blog.id} blog={blog} addLike={addLike} removeBlog={removeBlog}  canRemove={blog.user.username === user.username} />
          ))}
        </>
      )}
    </div>
  );
};

export default App;
