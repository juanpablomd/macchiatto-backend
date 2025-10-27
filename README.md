# ⚙️ Macchiatto ⚙️ - API DEL SERVIDOR (BACKEND)

API RESTful construida con Node.js y Express, diseñada para manejar la lógica central de Macchiatto. El servidor se enfoca en la autenticación segura, la gestión de la base de datos y el procesamiento transaccional.

## 🔑 Seguridad y Arquitectura

La seguridad y el orden son pilares de esta API:

* **Manejo de Secretos (`.env`):** Todas las claves sensibles (JWT, Google OAuth, credenciales de DB) se almacenan en el archivo **`.env`**, que está **totalmente excluido de Git** (`.gitignore`), previniendo filtraciones de datos críticos.
* **Tokenización (JWT):** Implementación de JWT para la autenticación de usuarios. El token se utiliza no solo para verificar la identidad, sino también para transportar datos esenciales del usuario (ID, email, **puntos de lealtad**), reduciendo la carga de la base de datos en peticiones frecuentes.
* **Middlewares de Protección:** Uso de middlewares para validar tokens y proteger rutas restringidas.
* **Arquitectura Modular:** El código está organizado de manera clara para la mantenibilidad:
    * `routes/`: Definición de todos los endpoints.
    * `db/schemas/`: Modelos de Mongoose.
    * `db/actions/`: Lógica de interacción directa con la base de datos (CRUD).

## 📊 Funcionalidades Clave de la API

### 🔐 Autenticación y Cuentas
* **Login JWT:** Endpoints para iniciar sesión y emitir un token seguro.
* **Google OAuth:** Implementación del flujo de autenticación de Google para registro/login de terceros, manejando la creación o actualización de cuentas automáticamente.
* **Actualización de Perfil:** Rutas protegidas para que el usuario pueda modificar sus datos personales y **subir su foto de perfil** (manejo de archivos con **Multer**).

### 🛍️ Gestión de Productos y Carrito
* **Catálogo Completo:** Endpoints para obtener todos los productos y realizar **filtrado por categoría**.
* **Procesamiento de Venta (Checkout):** La ruta de checkout es crítica y realiza las siguientes acciones de forma atómica:
    1.  Verifica el stock de cada producto en el carrito.
    2.  Registra la venta en la base de datos.
    3.  Calcula los **puntos de lealtad** obtenidos en la transacción.
    4.  **Actualiza los puntos del usuario** en la base de datos.
    5.  **Emite un nuevo JWT** que incluye la cantidad actualizada de puntos, garantizando la sincronización inmediata con el Frontend.

### 📜 Transacciones y Datos
* **Historial de Pedidos:** Rutas para obtener el historial completo de ventas de un usuario específico.
* **Persistencia de Datos:** Uso de MongoDB para almacenar de forma fiable todas las colecciones (Usuarios, Productos, Ventas, Categorías, etc.).

## 🛠️ Tecnologías Utilizadas

| Categoría | Tecnología | Rol |
| :--- | :--- | :--- |
| **Servidor** | Node.js / Express | Framework base de la API. |
| **Persistencia** | MongoDB / Mongoose | Base de datos NoSQL y su ORM para la interacción. |
| **Seguridad** | `jsonwebtoken` (JWT) | Generación y verificación de tokens de sesión. |
| **OAuth** | `google-auth-library` | Manejo de tokens y verificación de credenciales de Google. |
| **Archivos** | `multer` | Middleware para la gestión de subida de archivos (fotos de perfil). |
| **Configuración**| `dotenv` | Carga de variables de entorno para mantener la API segura. |

## 🚀 Instalación y Ejecución

1.  **Clonar el Repositorio:**
    ```bash
    git clone [https://github.com/juanpablomd/macchiatto-backend.git](https://github.com/juanpablomd/macchiatto-backend.git)
    cd macchiatto-backend
    ```
2.  **Instalar Dependencias:**
    ```bash
    npm install
    ```
3.  **Configurar Variables de Entorno (CRÍTICO):**
    Crea un archivo llamado **`.env`** en la raíz del proyecto y añade tus claves.
    ```
    # .env
    MONGODB_URI = [URL_DE_TU_CLUSTER_O_LOCAL]
    JWT_SECRET="UNA_CLAVE_LARGA_Y_COMPLEJA"
    GOOGLE_CLIENT_ID='TU_CLIENT_ID'
    GOOGLE_CLIENT_SECRET='TU_CLIENT_SECRET'
    ```
4.  **Iniciar el Servidor:**
    ```bash
    npm start # O el comando que uses para iniciar tu API (ej: node index.js)
    ```

La API estará disponible y lista para recibir peticiones del Frontend.
