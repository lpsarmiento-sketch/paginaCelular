# Nexa

Tienda estática de demostración con Astro, JavaScript y CSS. Usa Node.js 24 LTS actualizado y npm.

## Desarrollo

```sh
npm ci
npm run dev -- --background
npx astro dev status
npx astro dev logs
npx astro dev stop
```

Abre la URL indicada por Astro, normalmente http://localhost:4321.

## Compilación y pruebas

```sh
npm run build
node test.mjs
npm run preview
```

La prueba usa Microsoft Edge instalado y Playwright Core. Lee los archivos de dist sin iniciar un servidor. Comprueba tres anchos de pantalla, filtros, navegación, carrito, IVA y compra simulada. Para revisar la compilación manualmente abre la dirección que imprime preview.

## Publicar en Vercel

1. Sube el repositorio a GitHub, GitLab o Bitbucket, incluyendo package-lock.json.
2. En Vercel selecciona Add New → Project e importa el repositorio.
3. Selecciona la carpeta que contiene package.json, el preset Astro y una versión compatible de Node (24.x). Usa npm ci para instalar, npm run build para compilar y dist como directorio de salida.
4. Pulsa Deploy. Verifica la URL pública, las fichas y el carrito. Cada cambio enviado a la rama de producción iniciará otro despliegue.

La [salida estática de Astro en Vercel](https://docs.astro.build/en/guides/deploy/vercel/) no requiere adaptador ni variables secretas.

## Personalización

- src/data/products.js contiene modelos, características, precios en USD antes del IVA y existencias ilustrativas. Los cuatro primeros son destacados.
- src/pages contiene las rutas. src/components y src/layouts contienen la interfaz reutilizable. Los estilos están en src/styles/site.css y la lógica de compra en src/scripts/shop.js.
- Sustituye contacto@example.com en src/pages/contacto.astro por tu dirección pública. El enlace abre el cliente de correo del visitante.
- Las imágenes de demostración en public/phones proceden de Apple Store y GSMArena. Verifica los permisos o reemplázalas por fotos propias antes de una publicación comercial.
- El carrito guarda identificadores y cantidades. El tema y los favoritos también se conservan localmente. Usa datos ficticios en el formulario. Se descartan al cerrar o confirmar. No hay backend, cobros, envíos ni reservas reales de inventario.
