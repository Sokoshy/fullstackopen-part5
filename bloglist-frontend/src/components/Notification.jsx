const Notification = ({ variant, message }) => {
  if (message === null || variant === null) {
    return null;
  }

  const role = variant === "error" ? "error" : "success";

  return (
    <div className={`${role}`}>
      {message}
    </div>
  )
}

export default Notification;
