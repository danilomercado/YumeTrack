// ¿Es de quien tiene la sesión? El inicio de sesión no trae el id: también se
// reconoce por el nombre.
export default function esPropio(user, { userId, userName } = {}) {
  if (!user) return false;
  if (user.id && userId && user.id === userId) return true;
  if (!user.userName || !userName) return false;
  return user.userName.trim().toLowerCase() === userName.trim().toLowerCase();
}
