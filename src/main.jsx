import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createBrowserRouter,
  RouterProvider,
} from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { store, persistor } from './store/index.js';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import ProtectedRoute from './guard/ProtectedRoute.jsx';
import { ToastContainer } from 'react-toastify';
import LoadingTemplate from './components/LoadingTemplate.jsx';
import ProductDetail from './pages/ProductDetail.jsx';


const ErrorPage = lazy(() => import("./pages/ErrorPage.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Orders = lazy(() => import("./pages/Orders.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const AllProduct = lazy(() => import("./pages/AllProduct.jsx"));
const LowProducts = lazy(() => import("./pages/LowProducts.jsx"));
const Analytics = lazy(() => import("./pages/Analytics.jsx"));
const Reviews = lazy(() => import("./pages/Reviews.jsx"));
const ShopDetail = lazy(() => import("./pages/ShopDetail.jsx"));
const ModalCreateShops = lazy(() => import("./pages/ModalCreateShops.jsx"));
const AllShops = lazy(() => import("./pages/AllShops.jsx"));
const CreateProduct = lazy(() => import("./pages/CreateProduct.jsx"));
const Products = lazy(() => import("./pages/Products.jsx"));
const Inventory = lazy(() => import("./pages/Inventory.jsx"))
const CreateInventory = lazy(() => import("./pages/CreateInventory.jsx"))

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: (
      <Suspense fallback={<LoadingTemplate />}>
        <ErrorPage />
      </Suspense>
    ),
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <Dashboard />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <Orders />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "inventory",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
             <Inventory />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "products",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <Products />
            </Suspense>
          </ProtectedRoute>
        ),
      },
       {
        path: "createinventory",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
             <CreateInventory />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <Profile />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "allproduct",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <AllProduct />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "lowproducts",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <LowProducts />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "analytics",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <Analytics />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "reviews",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <Reviews />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "shopdetail/:id",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <ShopDetail />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "modalcreateshops",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <ModalCreateShops />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "allshops",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <AllShops />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "createProduct",
        element: (
          <ProtectedRoute allowedRoles={['seller']}>
            <Suspense fallback={<LoadingTemplate />}>
              <CreateProduct />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'Product/:id',
        element: (
          <ProtectedRoute allowedRoles={["seller"]}>
            <Suspense fallback={<LoadingTemplate />}>
              <ProductDetail />
            </Suspense>
          </ProtectedRoute>
        )
      }
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <RouterProvider router={router} />
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      </PersistGate>
    </Provider>
  </StrictMode>
);
