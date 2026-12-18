# VICSON en GitHub + Supabase

Archivos:

| Archivo | Para qué |
|---|---|
| `index.html` | El programa (el mismo de Claude, conectado a Supabase) |
| `vb.js` | Conexión con Supabase: inicio de sesión, datos en vivo, soportes y descargas |
| `config.js` | **Aquí pegas** la URL y la llave pública de tu proyecto de Supabase |
| `supabase/1-estructura.sql` | Crea tablas, seguridad y la carpeta de soportes (se corre una vez) |
| `supabase/2-usuarios.sql` | Da el rol a Edgar (contador) y a Vylma (administradora) |

## 1. Respaldo desde Claude
En el programa actual: **Unidades → Datos → Descargar respaldo**. Guarda el `.zip`.

## 2. Supabase
1. supabase.com → **Start your project** → entra con GitHub.
2. **New project**: nombre `vicson`, contraseña fuerte (guárdala), región **East US (North Virginia)** o **South America (São Paulo)**. Espera ~2 min.
3. **SQL Editor → New query** → pega todo `supabase/1-estructura.sql` → **Run**. Debe decir *Success*.
4. **Authentication → Sign In / Providers**: desactiva **Allow new users to sign up** (solo entran los usuarios que tú crees).
5. **Authentication → Users → Add user → Create new user**: crea a Edgar y a Vylma con correo y contraseña, marcando **Auto Confirm User**.
6. **SQL Editor**: pega `supabase/2-usuarios.sql`, cambia los dos correos y **Run**. Al final debe mostrar las dos filas.
7. **Project Settings → API** (o botón **Connect**): copia **Project URL** y la llave **anon / publishable** y pégalas en `config.js`.

## 3. GitHub
1. github.com → **Sign up** (si no tienes cuenta).
2. **+ → New repository**: nombre `vicson`, **Public**, marca *Add a README* → **Create repository**.
3. **Add file → Upload files** → arrastra `index.html`, `vb.js` y `config.js` (ya editado) → **Commit changes**.
   (La carpeta `supabase/` no hace falta subirla.)
4. **Settings → Pages** → *Source*: **Deploy from a branch** → Branch **main** / **(root)** → **Save**.
5. En 1–2 minutos aparece el enlace: `https://TU-USUARIO.github.io/vicson/`.

## 4. Conectar los dos
1. Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://TU-USUARIO.github.io/vicson/`
   - **Redirect URLs** → Add: `https://TU-USUARIO.github.io/vicson/**`
2. Abre el enlace, entra como Edgar → **Unidades → Datos → Restaurar respaldo** → elige el `.zip` → **Restaurar** (dos toques).
3. Revisa Informes: las cifras deben coincidir con las de Claude.
4. Envía a Vylma el mismo enlace con su correo y contraseña. Al entrar, ve directo su pantalla de pagos y cobros.

## Cambios futuros
Para actualizar el programa: en GitHub abre `index.html` → ✏️ (o **Add file → Upload files** para reemplazarlo) → **Commit changes**. En 1–2 minutos queda en línea. `config.js` no se vuelve a tocar.

## Notas
- La llave *anon/publishable* es pública por diseño; lo que protege los datos son las reglas (RLS) del archivo 1: sin usuario no se ve nada, y Vylma solo puede escribir pagos (`recaudos`) y cobros (`cobros`).
- Los soportes quedan en una carpeta privada; se abren con enlaces que vencen a los 10 minutos.
- En el plan gratis, Supabase pausa el proyecto tras 7 días sin uso; se reactiva desde el panel con **Restore**. Descarga un respaldo cada mes (Unidades → Datos).
- Nunca pegues en `config.js` la llave **service_role / secret**.
