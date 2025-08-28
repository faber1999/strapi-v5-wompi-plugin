# wompi-plugin

Plugin para integrar pasarela de pagos con Wompi

**Nota:** Este plugin funciona únicamente con pesos colombianos (COP)

## Variables de Entorno

Para que el plugin funcione correctamente, debes configurar las siguientes variables de entorno en tu proyecto de Strapi:

### Variables Obligatorias

- `WOMPI_PUBLIC_KEY`: Clave pública de Wompi para autenticación en el frontend
- `WOMPI_PRIVATE_KEY`: Clave privada de Wompi para operaciones del servidor
- `WOMPI_WEBHOOK_SECRET`: Secreto para verificar la autenticidad de los webhooks de Wompi
- `WOMPI_INTEGRITY_SECRET`: Secreto para generar firmas de integridad en las transacciones
- `WOMPI_BASE_URL`: URL base de la API de Wompi (sandbox o producción)

### Variables Opcionales

- Ninguna variable adicional es requerida

### Configuración de Ejemplo

```env
# Configuración de Wompi
WOMPI_PUBLIC_KEY=pub_test_your_public_key_here
WOMPI_PRIVATE_KEY=prv_test_your_private_key_here
WOMPI_WEBHOOK_SECRET=your_webhook_secret_here
WOMPI_INTEGRITY_SECRET=your_integrity_secret_here

# URL de la API (sandbox o producción)
WOMPI_BASE_URL=https://sandbox.wompi.co
# Para producción usar: https://production.wompi.co
```

### Obtener las Claves

1. Regístrate en [Wompi](https://wompi.co)
2. Accede a tu panel de desarrollador
3. Copia las claves de tu entorno de prueba o producción
4. Configura el webhook secret y integrity secret según la documentación de Wompi

### URLs Disponibles

- **Sandbox (pruebas):** `https://sandbox.wompi.co`
- **Producción:** `https://production.wompi.co`

### Notas Importantes

- Para desarrollo usa `WOMPI_BASE_URL=https://sandbox.wompi.co` con las claves de sandbox
- Para producción usa `WOMPI_BASE_URL=https://production.wompi.co` con las claves de producción
- Asegúrate de que las claves y la URL correspondan al mismo entorno
- **Este plugin solo funciona con pesos colombianos (COP)**
