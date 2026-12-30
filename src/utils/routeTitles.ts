export function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/posts/create")) return "Create Post";
  if (/^\/posts\/[^/]+\/edit$/.test(pathname)) return "Edit Post";
  if (/^\/posts\/[^/]+$/.test(pathname)) return "Post Details";

  switch (pathname) {
    case "/dashboard":
      return "Dashboard";
    case "/posts":
      return "All Posts";
    case "/categories":
      return "Categories";
    case "/users":
      return "Users";
    case "/profile":
      return "Profile";
    case "/settings":
      return "Settings";
    default:
      return "Admin";
  }
}
