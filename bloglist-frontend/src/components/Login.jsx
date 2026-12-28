import { TextField, Button }  from '@mui/material'

const Login = ({ handleLogin, value, state }) => {
  return (
    <>
      <h2>Log in to application</h2>
      <form onSubmit={handleLogin}>
        <div>
          <TextField
            label="username"
            value={value.username}
            onChange={({ target }) => state.setUsername(target.value)}
            variant="standard"
          />
        </div>
        <div>
          <TextField
            label="password"
            value={value.password}
            onChange={({ target }) => state.setPassword(target.value)}
            variant="standard"
          />
        </div>
        <Button type="submit" variant="contained" style={{ marginTop: 10 }}>login</Button>
      </form>
    </>
  )
}

export default Login
