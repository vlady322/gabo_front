export default function Footer() {
  return (
    <footer>
      <div className="container">
        <p>&copy; {new Date().getFullYear()} Restaurante Gabo. Todos los derechos reservados.</p>
        <p style={{ marginTop: '10px', fontSize: '0.8rem', color: '#aaa' }}>El Alto, Bolivia</p>
      </div>
    </footer>
  );
}