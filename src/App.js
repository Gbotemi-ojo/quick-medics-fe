import { lazy, Suspense } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NavBar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Loader from './components/Loader/Loader';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Core Apex-Style Pharmacy Pages
const Home = lazy(() => import('./pages/Home'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const FeaturedPage = lazy(() => import('./pages/FeaturedPage'));
const Shop = lazy(() => import('./pages/Shop'));
const Product = lazy(() => import('./pages/Product'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const Refills = lazy(() => import('./pages/Refills'));

// Preserved QuickMedics Pages (Training, Affiliate, Auth & Info)
const TrainingApplication = lazy(() => import('./pages/TrainingApplication'));
const AffiliatePage = lazy(() => import('./pages/AffiliatePage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const Profile = lazy(() => import('./pages/Profile'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Services = lazy(() => import('./pages/Services'));
const Faq = lazy(() => import('./pages/Faq'));
const Returns = lazy(() => import('./pages/Returns'));
const BlogList = lazy(() => import('./pages/Bloglist'));
const BlogDetail = lazy(() => import('./pages/Blogdetail'));
const Privacy = lazy(() => import('./pages/privacy'));
const Terms = lazy(() => import('./pages/terms'));

function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Router>
        <ToastContainer
          position="top-right"
          autoClose={1600}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        <NavBar />

        <main className="main-content-offset">
          <Routes>
            {/* Primary Apex-Style Pharmacy Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/featured" element={<FeaturedPage />} />
            <Route path="/categories/:slug" element={<CategoryPage />} />
            <Route path="/products/:id" element={<Product />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/track" element={<TrackOrder />} />
            <Route path="/refills" element={<Refills />} />

            {/* Preserved QuickMedics Brand Pages */}
            <Route path="/training" element={<TrainingApplication />} />
            <Route path="/affiliate" element={<AffiliatePage />} />

            {/* Customer Account Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/profile" element={<Profile />} />

            {/* Info & Policy Routes */}
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/returns" element={<Returns />} />
            <Route path="/return-policy" element={<Returns />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/bloglist" element={<BlogList />} />
            <Route path="/blogdetail/:id" element={<BlogDetail />} />
          </Routes>
        </main>

        <Footer />
      </Router>
    </Suspense>
  );
}

export default App;
