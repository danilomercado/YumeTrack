import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import ServerWakingBanner from "../components/ServerWakingBanner/ServerWakingBanner";
import Footer from "../components/Footer/Footer";
import ChatDock from "../components/ChatDock/ChatDock";
import ErrorBoundary from "../components/ErrorBoundary/ErrorBoundary";
import CargandoPagina from "../diseno/CargandoPagina";

const Home = lazy(() => import("../pages/Home/Home"));
const Ingreso = lazy(() => import("../pages/Login/Ingreso"));
const Search = lazy(() => import("../pages/Search/Search"));
const MyList = lazy(() => import("../pages/MyList/MyList"));
const Profile = lazy(() => import("../pages/Profile/Profile"));
const Catalog = lazy(() => import("../pages/Catalog/Catalog"));
const PublicProfile = lazy(
  () => import("../pages/PublicProfile/PublicProfile"),
);
const Feed = lazy(() => import("../pages/Feed/Feed"));
const ReviewDetail = lazy(() => import("../pages/ReviewDetail/ReviewDetail"));
const ForgotPassword = lazy(
  () => import("../pages/ForgotPassword/ForgotPassword"),
);
const ResetPassword = lazy(
  () => import("../pages/ResetPassword/ResetPassword"),
);
const SecuritySettings = lazy(
  () => import("../pages/SecuritySettings/SecuritySettings"),
);
const Lists = lazy(() => import("../pages/Lists/Lists"));
const ListDetail = lazy(() => import("../pages/ListDetail/ListDetail"));
const AdminReports = lazy(() => import("../pages/AdminReports/AdminReports"));
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));

// Las pantallas de cuenta van solas, sin menú, pie ni chat.
const SOLAS = /^\/(login|register|forgot-password|reset-password)\/?$/i;
const INGRESO = /^\/(login|register)\/?$/i;

const AppRouter = () => {
  const { pathname } = useLocation();
  const sola = SOLAS.test(pathname);
  // Cada ruta se monta de nuevo, salvo ingreso y registro: comparten pantalla.
  const clave = INGRESO.test(pathname) ? "ingreso" : pathname;

  return (
    <>
      {!sola && <Navbar />}
      <ServerWakingBanner />

      <ErrorBoundary>
        <Suspense fallback={<CargandoPagina />}>
            <Routes key={clave}>
              <Route path="/" element={<Home />} />
              <Route element={<Ingreso />}>
                <Route path="/login" element={null} />
                <Route path="/register" element={null} />
              </Route>
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/l/:token" element={<ListDetail />} />
              <Route
                path="/lists"
                element={
                  <ProtectedRoute>
                    <Lists />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute>
                    <AdminReports />
                  </ProtectedRoute>
                }
              />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/settings/security"
                element={
                  <ProtectedRoute>
                    <SecuritySettings />
                  </ProtectedRoute>
                }
              />
              <Route path="/feed" element={<Feed />} />
              <Route path="/reviews/:id" element={<ReviewDetail />} />
              <Route path="/search" element={<Search />} />
              <Route path="/catalog" element={<Catalog />} />

              <Route
                path="/my-list"
                element={
                  <ProtectedRoute>
                    <MyList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              <Route path="/profile/:username" element={<PublicProfile />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
      </ErrorBoundary>

      {!sola && (
        <>
          <Footer />
          <ChatDock />
        </>
      )}
    </>
  );
};

export default AppRouter;
