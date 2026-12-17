import { useState, useEffect } from "react";
import Blog from "./components/Blog";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";
import Login from "./components/Login";
import BlogForm from "./components/BlogForm";

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [notice, setNotice] = useState({ variant: null, message: null });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);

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

      setNotice({ variant: "success", message: `A new blog ${blog.title} by ${blog.author} added` });
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
    } catch (err) {

      setNotice({ variant: "error", message: err.response?.data?.error ?? "Something went wrong" });
      setTimeout(() => {
        setNotice({ variant: null, message: null });
      }, 5000);
      console.log(err.response);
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
            {user.name} logged in{" "}
            <button
              onClick={() => {
                window.localStorage.removeItem("loggedBlogappUser");
                blogService.setToken(null);
                setUser(null);
              }}
            >
              logout
            </button>{" "}
          </p>
          <BlogForm createBlog={addBlog} />
          {blogs.map((blog) => (
            <Blog key={blog.id} blog={blog} />
          ))}
        </>
      )}
    </div>
  );
};

export default App;
