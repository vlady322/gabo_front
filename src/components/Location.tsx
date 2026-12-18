import { MapPin, Clock, Phone } from 'lucide-react';

export default function Location() {
  return (
    <section id="ubicacion" className="location-section">
      <div className="container">
        <h2 className="section-title">Ubícanos</h2>
        <p className="section-subtitle">Ven a disfrutar de una excelente comida</p>
        
        <div className="location-content">
          <div className="location-info">
            <div className="info-card">
              <h3><MapPin size={24} color="#d4af37" /> Dirección</h3>
              <p>Carr. a Viacha Ladislao Cabrera,<br />El Alto, Departamento de La Paz, Bolivia</p>
            </div>
            <div className="info-card">
              <h3><Clock size={24} color="#d4af37" /> Horarios de Atención</h3>
              <p><strong>Lunes a Domingo</strong><br />09:00 AM - 05:00 PM</p>
            </div>
            <div className="info-card">
              <h3><Phone size={24} color="#d4af37" /> Contacto</h3>
              <p>+591 70000000 (Ficticio por ahora)</p>
            </div>
          </div>
          
          <div className="location-map">
            {/* El iframe que proporcionaste */}
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d338.09299744363!2d-68.17859990191037!3d-16.521774658953177!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x915edf0883bc4953%3A0xf6c56020698b5040!2sRestaurant%20%22Gabo%22!5e0!3m2!1ses-419!2sbo!4v1794925345212!5m2!1ses-419!2sbo" 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="strict-origin-when-cross-origin"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}