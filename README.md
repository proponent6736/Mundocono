# 🏴‍☠️ MundoCono — Aventura Pirata de 4º de Primaria (Andalucía)

**MundoCono** es una Progressive Web App (PWA) educativa de refuerzo diario estilo Smartick, ambientada en el universo pirata de *One Piece* y diseñada especialmente para usarse en **tablet** (iPad o Android) sin necesidad de servidores ni conexión constante a internet.

---

## ✨ Características principales

- **100% sin servidor y sin conexión (Offline):** Todo el progreso, Berries, racha diaria, tripulación y estadísticas se guardan localmente en la tablet (`localStorage` bajo la clave `mundocono_save_v1`).
- **Temario oficial completo (11 Unidades / 176 preguntas reales):** Conocimiento del Medio de **4º de Primaria en Andalucía**, repartido en 3 trimestres y adaptado para niños de 9 años (Doñana, Guadalquivir, Sierra Nevada, Itálica, Junta de Andalucía, etc.).
- **Misión Diaria Smartick ("¡Zarpar!"):** Sesión corta de 10 preguntas (~10 minutos) que mezcla un **80% de la unidad activa** y un **20% de repaso** de islas ya superadas.
- **4 mecánicas táctiles pensadas para tablet:** Elección múltiple, *Busca el intruso*, *Verdadero / Falso* y *Toca para emparejar* (sin arrastres incómodos).
- **Aprendizaje sin frustración:** Si falla, Chopper aparece explicando el motivo de forma amable y la pregunta vuelve al final de la sesión para reforzarla.
- **Luffy y sus Gears:** Empieza con Luffy Clásico y desbloquea **Gear 2** (3 islas), **Gear 4** (7 islas) y **Gear 5 Nika** (11 islas).
- **Tienda del Thousand Sunny:** Canjea Berries para reclutar a Zoro, Nami, Chopper, Sanji, Usopp, Robin y Franky, personalizar el barco y el cartel *SE BUSCA*, o comprar **Frutas del Diablo** (50/50, Escudo de Haki, Pista de Nico Robin).
- **Sonido integrado (Web Audio API):** Efectos de combate, cofres y monedas sin archivos externos, con botón de silenciar visible en todo momento.
- **Panel de Padres protegido por PIN** (PIN inicial por defecto: **`1234`**).

---

## 🚀 Paso a paso para publicar MundoCono gratis en GitHub Pages

No necesitas contratar ningún servidor. GitHub incluye el despliegue automático mediante el archivo `.github/workflows/deploy.yml` ya incluido.

### 1. Crear el repositorio en GitHub
1. Entra en [github.com](https://github.com) con tu cuenta (o crea una gratis).
2. Pulsa el botón verde **New** (Nuevo repositorio).
3. Ponle un nombre, por ejemplo `mundocono`.
4. Déjalo como **Public** (para usar GitHub Pages gratis) y pulsa **Create repository**.

### 2. Subir el código a la rama `main`
Si usas terminal en la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Primera versión de MundoCono"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/mundocono.git
git push -u origin main
```

*(También puedes usar **GitHub Desktop**: "Add existing repository", hacer Commit y pulsar "Publish repository".)*

### 3. Activar GitHub Pages (solo se hace una vez)
1. En tu repositorio de GitHub, entra en la pestaña **Settings** (Configuración).
2. En el menú lateral izquierdo, entra en **Pages**.
3. En el apartado **Build and deployment -> Source**, selecciona **GitHub Actions**.
4. Ve a la pestaña **Actions** de tu repositorio: verás ejecutarse automáticamente el flujo **"Desplegar MundoCono en GitHub Pages"**.
5. Cuando aparezca el tic verde ✅ (tarda ~1 minuto), vuelve a **Settings -> Pages** y verás la dirección web lista para abrir desde la tablet, por ejemplo:
   `https://TU_USUARIO.github.io/mundocono/`

---

## 📱 Cómo instalarla como app en la tablet del niño

Una vez abierta la URL de GitHub Pages en la tablet:

### En iPad (Safari)
1. Abre la URL en **Safari** (es importante usar Safari en iPadOS).
2. Pulsa el botón **Compartir** (cuadrado con flecha hacia arriba) en la barra superior.
3. Toca **"Añadir a pantalla de inicio"**.
4. Confirma el nombre **MundoCono** y pulsa **Añadir**.
5. ¡Listo! Ya aparecerá como una app más con su icono del sombrero de paja y funcionará sin internet.

### En Tablet Android (Google Chrome)
1. Abre la URL en **Google Chrome**.
2. Pulsa los tres puntos verticales arriba a la derecha (⋮) o el aviso inferior de instalación.
3. Toca **"Instalar aplicación"** (o *"Añadir a pantalla de inicio"*).
4. ¡Listo! Se instalará a pantalla completa y funcionará offline tras la primera apertura.

---

## 🖼️ Cómo poner imágenes reales de One Piece (opcional)

Por defecto, todos los personajes muestran ilustraciones vectoriales creadas por código (nunca verás iconos de imagen rota). Si quieres usar tus propios PNG:
- Consulta el archivo [COMO_PONER_IMAGENES.txt](./COMO_PONER_IMAGENES.txt) en la raíz del proyecto.
- Copia los archivos dentro de `public/img/` con los nombres exactos (`luffy.png`, `zoro.png`, `kaido.png`, etc.) y haz `push` a `main`.

---

## 🔐 Uso del Panel de Padres

- Toca el icono discreto del **candado** arriba a la derecha o el botón **Panel de Padres** en la Cubierta del Barco.
- Introduce el PIN inicial **`1234`** (puedes cambiarlo dentro del panel por otro de 4 dígitos).
- Desde ahí podrás:
  - Activar o bloquear unidades según el ritmo real del colegio (o activar el **Modo Libre** para abrir las 11 islas).
  - Consultar el % de acierto por unidad y los **saberes básicos donde más falla** tu hijo/a.
  - Regalar un **Cofre Bonus (+500 Berries)** por buenas notas.
  - **Exportar o importar un código de partida** para copiar el progreso a otra tablet.
  - Reiniciar la partida con doble confirmación.

---

## 🛠️ Desarrollo local (opcional)

```bash
npm install
npm run dev
npm run build
```
