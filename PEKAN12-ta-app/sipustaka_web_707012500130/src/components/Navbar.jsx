import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const primaryBtn =
    "text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors";
  const ghostBtn =
    "text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 transition-colors";

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 dark:bg-gray-800 dark:border-gray-700 shadow-xs">
        <div className="flex justify-between items-center mx-auto max-w-screen-xl">
          <Link
            to="/"
            className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            Si
            <span className="text-primary-600 dark:text-primary-500">
              Pustaka
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/" className={ghostBtn}>
              Buku
            </Link>

            {token ? (
              <>
                <Link to="/loans" className={ghostBtn}>
                  Peminjaman Saya
                </Link>
                <Link to="/books/new" className={primaryBtn}>
                  Tambah Buku
                </Link>
                {user?.name && (
                  <span className="hidden md:inline-block text-sm text-gray-700 dark:text-gray-300 mx-1">
                    Halo, <span className="font-semibold">{user.name}</span>
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 hover:bg-red-50 dark:text-gray-300 dark:hover:text-red-400 dark:hover:bg-gray-700 font-medium rounded-lg text-sm px-3 py-2 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={ghostBtn}>
                  Log in
                </Link>
                <Link to="/register" className={primaryBtn}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
