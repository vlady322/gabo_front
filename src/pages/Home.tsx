import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Menu from '../components/Menu';
import ReservationForm from '../components/ReservationForm';
import Location from '../components/Location';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Menu />
        <ReservationForm />
        <Location />
      </main>
      <Footer />
    </>
  );
}