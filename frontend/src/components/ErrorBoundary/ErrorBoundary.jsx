import { Component } from "react";
import PantallaTorii from "../../diseno/PantallaTorii";

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Error de render:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <PantallaTorii
        titulo="Algo salió mal"
        texto="Ocurrió un error inesperado. Recargá la página para volver a intentar."
      >
        <button
          type="button"
          className="btn wh"
          onClick={() => window.location.assign("/")}
        >
          Volver al inicio
        </button>
      </PantallaTorii>
    );
  }
}

export default ErrorBoundary;
