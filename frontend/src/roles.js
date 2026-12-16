export function homeFor(role) {
  if (role === "admin") return "/admin";
  if (role === "department") return "/department";
  return "/report";
}