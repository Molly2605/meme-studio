# Meme Studio

Aplicación web para crear y descargar memes desde el navegador. Permite cargar una imagen, editar textos, ajustar filtros y exportar el resultado como PNG, sin instalar dependencias ni enviar imágenes a un servidor.

## Funcionalidades

- Cargar una imagen desde un archivo local o desde una URL.
- Editar y quitar los textos superior e inferior.
- Personalizar tipografía, tamaño, alineación, color, fondo, espaciado y alto de línea.
- Aplicar brillo, contraste, saturación, opacidad, desenfoque, escala de grises, sepia, tono e inversión.
- Restablecer los filtros de imagen.
- Alternar entre tema claro y oscuro; la preferencia se conserva en el navegador.
- Descargar el meme terminado en formato PNG.
- Interfaz adaptable a escritorio y dispositivos móviles.

## Requisitos

- Un navegador moderno con soporte para HTML5 Canvas.
- Para ejecutar la aplicación localmente no se requiere Node.js, compilación ni instalación de paquetes.

## Uso

1. Clona el repositorio o descarga sus archivos.
2. Abre `index.html` en un navegador.
3. En la pestaña **Imagen**, carga un archivo de tu dispositivo o pega un enlace de imagen.
4. Ajusta los filtros y cambia a la pestaña **Texto** para personalizar el meme.
5. Selecciona **Descargar meme** para guardar el PNG.

También se puede servir el directorio con cualquier servidor estático. Por ejemplo, con Python:

```bash
python -m http.server 8000
```

Después, abre <http://localhost:8000>.

### Imágenes desde una URL

Algunos sitios no permiten que otros dominios exporten sus imágenes por Canvas (política CORS). Si la descarga falla para una imagen enlazada, guárdala en tu dispositivo y cárgala con **Seleccionar archivo**. Las imágenes locales no dependen de esa política.

## Estructura

```text
.
├── index.html   # Estructura y controles de la aplicación
├── script.js    # Interacciones, filtros y exportación PNG
├── style.css    # Diseño adaptable y temas
└── README.md    # Documentación
```

## Tecnologías

- HTML semántico
- CSS
- JavaScript nativo
- Canvas API para generar la imagen descargable

## Privacidad

El procesamiento se realiza en el navegador. La aplicación no tiene backend ni carga imágenes a un servicio externo. Los recursos tipográficos opcionales se solicitan a Google Fonts; si no hay conexión, se utilizan fuentes alternativas del sistema.

## Licencia

Este repositorio no incluye actualmente un archivo de licencia. Consulta con la autora antes de reutilizar o distribuir el código.

## Autora

[Molly2605 en GitHub](https://github.com/Molly2605)
