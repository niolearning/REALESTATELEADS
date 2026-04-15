# 🏠 Pipeline de Clientes — Atelle Real Estate

Aplicación web para registrar y clasificar posibles clientes de real estate: dueños que venden directamente y realtors.

## ✨ Funciones

- **Registrar clientes** con nombre, teléfono, dirección, precio estimado y notas
- **Subir foto** de la propiedad para identificarla visualmente
- **Clasificar** por tipo (Dueño directo / Realtor) y estado del lead (Caliente / Tibio / Frío)
- **Buscar y filtrar** por nombre o dirección
- **Vista de detalle** con botón de llamada directa
- **Editar y eliminar** clientes
- **Estadísticas** en tiempo real (total leads, dueños, realtors, leads calientes)
- **Datos persistentes** guardados en el navegador (localStorage)

## 🚀 Cómo usar

### Opción 1 — Abrir directo (sin servidor)

Solo abre `index.html` en tu navegador. No necesitas instalar nada.

### Opción 2 — GitHub Pages (recomendado para tenerlo en línea)

1. Crea un repositorio en GitHub y sube los 3 archivos
2. Ve a **Settings → Pages**
3. En **Source** selecciona `main` branch y carpeta `/ (root)`
4. GitHub te dará una URL pública tipo `https://tuusuario.github.io/tu-repo`

### Opción 3 — Servidor local

```bash
# Python 3
python -m http.server 3000

# Node.js (npx)
npx serve .
```

Luego abre `http://localhost:3000` en tu navegador.

## 📁 Archivos

```
real-estate-leads/
├── index.html   # Estructura de la app
├── styles.css   # Estilos visuales
├── app.js       # Lógica y datos
└── README.md    # Este archivo
```

## 💾 Almacenamiento

Los datos se guardan en `localStorage` del navegador bajo la clave `atelle_re_leads_v2`. Esto significa:

- Los datos persisten aunque cierres el navegador
- Son locales a ese navegador/dispositivo
- Para exportar/importar datos entre dispositivos, puedes abrir la consola del navegador y usar `localStorage.getItem('atelle_re_leads_v2')`

## 📱 Compatible con

- Chrome, Safari, Firefox, Edge
- Móvil y escritorio
- La cámara del celular puede usarse para subir fotos de propiedades

---

Hecho para **Atelle Production** · Real Estate Pipeline
