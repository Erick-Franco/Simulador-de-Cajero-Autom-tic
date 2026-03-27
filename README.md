# 🏧 Simulador de Cajero Automático (ATM)

Un simulador full-stack de un cajero automático que permite realizar operaciones bancarias esenciales con una interfaz moderna y un backend sólido y persistente. Construido con **React (Vite)** para el frontend y **Express.js + Prisma ORM + MySQL** para el backend.

## 🚀 Características Principales

* **Autenticación Segura**: Inicio de sesión mediante número de tarjeta y PIN (encriptado con `bcrypt`).
* **Seguridad de Tarjeta**: Bloqueo automático de la tarjeta después de 3 intentos de PIN fallidos consecutivos.
* **Control de Límites**: Validación de límite máximo de retiro diario por cuenta.
* **Operaciones Básicas**: Retiros, depósitos y consulta de saldo en tiempo real.
* **Historial de Movimientos**: Registro detallado de transacciones con marca de tiempo (timestamp).
* **UI/UX Moderna**: Interfaz de usuario "Glassmorphism" con modo oscuro, alertas interactivas y 100% responsiva.

## 🛠️ Tecnologías Utilizadas

### Backend (`/cajero-atm`)
* **Node.js & Express.js**: Creación de la API REST.
* **Prisma ORM (v5)**: Modelado de datos y consultas tipadas a la base de datos.
* **MySQL**: Base de datos relacional.
* **Bcrypt**: Hashing seguro de contraseñas (PIN).

### Frontend (`/cajero-frontend`)
* **React 19**: Construcción de la interfaz de usuario.
* **Vite**: Empaquetador extremadamente rápido para el entorno de desarrollo.
* **Vanilla CSS**: Estilos puros modernos utilizando variables CSS y animaciones suaves.

---

## ⚙️ Requisitos Previos

Asegúrate de tener instalado en tu sistema:
- [Node.js](https://nodejs.org/es/) (v18 o superior)
- Servidor de [MySQL](https://www.mysql.com/) en ejecución localmente o remoto.

---

## 🏃 Instalación y Uso

### 1. Configuración del Backend

1. Navega a la carpeta del backend:
   ```bash
   cd cajero-atm
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Crea un archivo `.env` en la raíz de `cajero-atm` y configura tu cadena de conexión a MySQL:
   ```env
   # Asegúrate de poner la contraseña si usas una en tu MySQL local (ej: root:password@localhost)
   DATABASE_URL="mysql://root@127.0.0.1:3306/cajero_db"
   ```

4. Sincroniza la base de datos usando Prisma:
   ```bash
   npx prisma db push
   ```

5. **(Opcional pero Recomendado)** Genera datos de prueba (cuentas y tarjetas):
   ```bash
   npm run seed
   ```
   *Esto creará dos usuarios de prueba para que puedas probar el sistema.*

6. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   *La API estará corriendo en `http://localhost:3000`.*

### 2. Configuración del Frontend

1. Abre una nueva terminal y navega a la carpeta del frontend:
   ```bash
   cd cajero-frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de Vite:
   ```bash
   npm run dev
   ```
   *La interfaz web estará lista en `http://localhost:5173`.*

---

## 🧪 Usuarios de Prueba (Seed)

Si corriste el comando `npm run seed`, puedes iniciar sesión en el frontend usando cualquiera de estas credenciales:

**Usuario 1 (Juan Pérez):**
* **Tarjeta:** `4000-1234-5678-9010`
* **PIN:** `1234`
* **Límite Diario:** $5,000

**Usuario 2 (María García):**
* **Tarjeta:** `4000-9876-5432-1000`
* **PIN:** `5678`
* **Límite Diario:** $3,000

---

## 🔗 Endpoints de la API (Backend)

| Método | Endpoint                        | Descripción                             |
| :---   | :---                            | :---                                    |
| `POST` | `/api/autenticar`               | Inicia sesión y valida el PIN.         |
| `GET`  | `/api/saldo/:tarjetaId`         | Obtiene el balance y límite diario.    |
| `POST` | `/api/retirar`                  | Retira fondos (valida límites y saldo).|
| `POST` | `/api/depositar`                | Ingresa fondos a la cuenta.            |
| `PUT`  | `/api/cambiar-pin`              | Actualiza el PIN de manera segura.     |
| `GET`  | `/api/transacciones/:tarjetaId` | Historial completo de operaciones.     |

---

## 📄 Licencia

Este proyecto fue desarrollado con propósitos educativos. Tienes la libertad de bifurcarlo (fork) y modificarlo.
