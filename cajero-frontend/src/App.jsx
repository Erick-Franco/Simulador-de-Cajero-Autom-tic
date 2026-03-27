import { useState, useEffect } from "react";
import "./index.css";

const API_URL = "http://localhost:3000/api";

function App() {
  const [tarjetaId, setTarjetaId] = useState(null);
  const [titular, setTitular] = useState("");
  const [saldo, setSaldo] = useState(0);
  const [limiteDiario, setLimiteDiario] = useState(0);
  const [transacciones, setTransacciones] = useState([]);
  
  // Auth state
  const [numero, setNumero] = useState("4000-1234-5678-9010");
  const [pin, setPin] = useState("1234");
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeModal, setActiveModal] = useState(null);
  const [monto, setMonto] = useState("");
  
  // PIN change state
  const [pinActual, setPinActual] = useState("");
  const [pinNuevo, setPinNuevo] = useState("");

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleError = (err) => {
    setError(err.message || "Error de conexión con el banco");
    setSuccess("");
  };

  // ─── EFFECTS ──────────────────────────────────
  useEffect(() => {
    if (tarjetaId) {
      cargarDatosCuenta();
    }
  }, [tarjetaId]);

  // ─── API ACTIONS ────────────────────────────────
  const cargarDatosCuenta = async () => {
    try {
      const [resSaldo, resTx] = await Promise.all([
        fetch(`${API_URL}/saldo/${tarjetaId}`),
        fetch(`${API_URL}/transacciones/${tarjetaId}`),
      ]);
      
      const dataSaldo = await resSaldo.json();
      const dataTx = await resTx.json();
      
      if (!resSaldo.ok) throw new Error(dataSaldo.error);
      
      setTitular(dataSaldo.titular);
      setSaldo(dataSaldo.saldo);
      setLimiteDiario(dataSaldo.limiteRetiroDiario);
      setTransacciones(dataTx.transacciones || []);
    } catch (err) {
      handleError(err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearMessages();
    
    try {
      const res = await fetch(`${API_URL}/autenticar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numero, pin }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setTarjetaId(data.tarjetaId);
      setTitular(data.titular);
      setSuccess("¡Bienvenido!");
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setTarjetaId(null);
    setTitular("");
    setSaldo(0);
    setTransacciones([]);
    setPin("");
    clearMessages();
  };

  const procesarTransaccion = async (tipo) => {
    setLoading(true);
    clearMessages();
    
    try {
      const endpoint = tipo === "RETIRO" ? "/retirar" : "/depositar";
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tarjetaId, monto: parseFloat(monto) }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setSuccess(data.mensaje);
      setMonto("");
      setActiveModal(null);
      await cargarDatosCuenta();
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePin = async () => {
    setLoading(true);
    clearMessages();
    
    try {
      const res = await fetch(`${API_URL}/cambiar-pin`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tarjetaId, pinActual, pinNuevo }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setSuccess(data.mensaje);
      setPinActual("");
      setPinNuevo("");
      setActiveModal(null);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  // ─── RENDER COMPONENTS ──────────────────────────
  
  if (!tarjetaId) {
    return (
      <div className="auth-container glass-panel">
        <h1 className="title">Cajero ATM</h1>
        <p className="subtitle">Ingrese sus credenciales para acceder</p>
        
        {error && <div className="alert">{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Número de Tarjeta</label>
            <input
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="0000-0000-0000-0000"
              required
            />
          </div>
          <div className="form-group">
            <label>Defina su PIN de 4 dígitos</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="****"
              maxLength={4}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Verificando..." : "Ingresar ➔"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Columna Principal */}
      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>Bienvenido,</h2>
            <h1 style={{ fontSize: '2rem' }}>{titular}</h1>
          </div>
          <button onClick={handleLogout} className="btn btn-outline" style={{ width: 'auto', padding: '0.5rem 1rem' }}>
            Salir ⎋
          </button>
        </div>

        <div style={{ marginTop: '2.5rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>Saldo Disponible</p>
          <div className="balance-amount">
            ${saldo.toFixed(2)}
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Límite retiro diario: ${limiteDiario.toFixed(2)}
          </p>
        </div>

        {error && <div className="alert" style={{ marginTop: '1.5rem' }}>{error}</div>}
        {success && <div className="alert alert-success" style={{ marginTop: '1.5rem' }}>{success}</div>}

        <div className="actions-grid">
          <button className="btn btn-primary" onClick={() => { clearMessages(); setActiveModal("RETIRAR"); }}>
            💵 Retirar
          </button>
          <button className="btn btn-primary" style={{ background: 'var(--success)' }} onClick={() => { clearMessages(); setActiveModal("DEPOSITAR"); }}>
            💰 Depositar
          </button>
          <button className="btn btn-outline" style={{ gridColumn: '1 / -1' }} onClick={() => { clearMessages(); setActiveModal("PIN"); }}>
            🔐 Cambiar PIN
          </button>
        </div>
      </div>

      {/* Columna Lateral - Movimientos */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Últimos Movimientos</h3>
        
        {transacciones.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>
            No hay transacciones recientes
          </p>
        ) : (
          <div className="transactions-list">
            {transacciones.map(tx => (
              <div key={tx.id} className="transaction-item">
                <div className="tx-details">
                  <span className="tx-type">{tx.tipo}</span>
                  <span className="tx-date">{new Date(tx.fecha).toLocaleString()}</span>
                </div>
                <div className={`tx-amount ${tx.tipo === 'RETIRO' ? 'amount-negative' : 'amount-positive'}`}>
                  {tx.tipo === 'RETIRO' ? '-' : '+'}${tx.monto.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {activeModal === "RETIRAR" && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <h2>Retirar Efectivo</h2>
            <p className="subtitle" style={{ marginBottom: '1rem', textAlign: 'left' }}>
              Su saldo: ${saldo.toFixed(2)}
            </p>
            <div className="form-group">
              <label>Monto a retirar ($)</label>
              <input 
                type="number" 
                value={monto} 
                onChange={(e) => setMonto(e.target.value)} 
                placeholder="Ej. 100"
                min="1"
                step="0.01"
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={() => procesarTransaccion("RETIRO")} disabled={loading || !monto}>
                {loading ? "Procesando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === "DEPOSITAR" && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <h2>Depositar Efectivo</h2>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Monto a depositar ($)</label>
              <input 
                type="number" 
                value={monto} 
                onChange={(e) => setMonto(e.target.value)} 
                placeholder="Ej. 500"
                min="1"
                step="0.01"
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancelar</button>
              <button className="btn btn-primary" style={{ background: 'var(--success)' }} onClick={() => procesarTransaccion("DEPOSITAR")} disabled={loading || !monto}>
                {loading ? "Procesando..." : "Depositar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === "PIN" && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <h2>Cambio de Seguridad</h2>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>PIN Actual</label>
              <input 
                type="password" 
                maxLength={4} 
                value={pinActual} 
                onChange={(e) => setPinActual(e.target.value)} 
                placeholder="****"
              />
            </div>
            <div className="form-group">
              <label>Nuevo PIN</label>
              <input 
                type="password" 
                maxLength={4} 
                value={pinNuevo} 
                onChange={(e) => setPinNuevo(e.target.value)} 
                placeholder="****"
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setActiveModal(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleUpdatePin} disabled={loading || !pinActual || !pinNuevo}>
                {loading ? "Actualizando..." : "Actualizar PIN"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
