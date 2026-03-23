function generateNotificationMessage(notify) {
  // Only non serialized
  if (notify.like) return `${notify.author?.fullName} liked a post`;
  if (notify.comment) return `${notify.author?.fullName} commented a post`;
  if (notify.message) return `${notify.author?.fullName} send a message`;
  return "";
}

export { generateNotificationMessage };
