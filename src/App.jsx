import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import BackToTop from './components/BackToTop';
import Home from './pages/Home';
import Menu from './pages/Menu';
import About from './pages/About';
import Gallery from './pages/Gallery';
import Reservation from './pages/Reservation';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <BackToTop />
    </div>
  );
}

const router = createBrowserRouter([
  { path: '/', element: <Layout><Home /></Layout> },
  { path: '/menu', element: <Layout><Menu /></Layout> },
  { path: '/about', element: <Layout><About /></Layout> },
  { path: '/gallery', element: <Layout><Gallery /></Layout> },
  { path: '/reservation', element: <Layout><Reservation /></Layout> },
  { path: '/contact', element: <Layout><Contact /></Layout> },
  { path: '*', element: <Layout><NotFound /></Layout> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
