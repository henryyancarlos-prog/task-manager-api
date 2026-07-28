# Plan de Backups — Task Manager API (PostgreSQL en Render)

> **Nota importante sobre la plataforma:** Render **no ofrece backups automáticos ni recuperación de punto en el tiempo (PITR) en el plan gratuito** de PostgreSQL. Esas funciones solo están disponibles en planes de pago. Como este proyecto usa (o puede usar) el plan gratuito, este plan de backups asume que **la responsabilidad de respaldar los datos es manual**, y no depende de una función automática del proveedor.

## 1. Información que será respaldada
- Toda la base de datos PostgreSQL `task_manager` alojada en Render, incluyendo:
  - Estructura de la tabla `tasks` (columnas, tipos de datos, restricciones).
  - Todos los registros almacenados (tareas creadas, actualizadas o eliminadas).
- El archivo `.env` con las credenciales de conexión, guardado de forma segura **fuera del repositorio** de GitHub (nunca se sube, está protegido por `.gitignore`).

## 2. Frecuencia de los respaldos
- **Backup manual semanal**: se genera una copia completa de la base de datos usando `pg_dump` una vez por semana, o justo después de cualquier cambio importante de datos.
- **Backup obligatorio antes de cada cambio estructural**: cualquier modificación al esquema (agregar columnas, cambiar restricciones, etc.) debe ir precedida de un backup manual.
- **Backup obligatorio antes de cada despliegue (deploy)**: como parte del checklist previo a un `git push` a `main`, para poder revertir si el despliegue introduce un problema.

> Si en el futuro se actualiza a un plan de pago de Render, se recomienda activar además el punto-en-tiempo (PITR) que ofrece la plataforma de forma nativa, ya que permite restaurar a cualquier momento de los últimos días sin depender de backups manuales.

## 3. Lugar de almacenamiento
Como Render no aloja los backups manuales de forma permanente (las exportaciones desde su panel se retienen solo 7 días), los backups se almacenan por fuera de la plataforma, en al menos dos ubicaciones (regla de redundancia):

1. **Almacenamiento local**: carpeta dedicada en la computadora del responsable del proyecto:
   ```
   backups/
     task_manager/
       2026-07-27_task_manager.sql.gz
       2026-08-03_task_manager.sql.gz
   ```
2. **Almacenamiento en la nube personal**: copia adicional subida a un servicio de almacenamiento (Google Drive, OneDrive, o un bucket privado de Amazon S3/Google Cloud Storage), para no depender de un solo dispositivo.

Retención sugerida: mantener al menos las últimas 4 copias semanales (rotación circular, eliminando la más antigua al agregar una nueva).

## 4. Procedimiento de recuperación ante fallos

### Paso 1 — Obtener la URL de conexión de la base de datos en Render
Desde el panel de Render → tu base de datos → copiar el **External Database URL**.

### Paso 2 — Identificar el backup a restaurar
Elegir el archivo `.sql.gz` más reciente y válido, guardado según la sección anterior.

### Paso 3 — Descomprimir el archivo
```bash
gunzip task_manager_backup.sql.gz
```

### Paso 4 — Restaurar sobre la base de datos de Render
```bash
psql "<EXTERNAL_DATABASE_URL_DE_RENDER>" < task_manager_backup.sql
```
> Solo restaurar sobre una base de datos vacía; si ya tiene datos, primero limpiar las tablas afectadas para evitar duplicados o conflictos.

### Paso 5 — Verificar la integridad de los datos
```bash
psql "<EXTERNAL_DATABASE_URL_DE_RENDER>" -c "SELECT COUNT(*) FROM tasks;"
```

### Paso 6 — Verificar que la API funciona correctamente contra la base restaurada
```bash
curl https://<url-publica-de-la-api>.onrender.com/health
```
Debe responder `"status": "ok"` y `"database": "connected"`.

### Paso 7 — Documentar el incidente
Registrar fecha, causa de la falla, y qué backup se utilizó, para referencia futura.

## 5. Comando para generar el backup manualmente

Usando la External Database URL de Render:
```bash
pg_dump "<EXTERNAL_DATABASE_URL_DE_RENDER>" -F p -f task_manager_backup.sql
gzip task_manager_backup.sql
```

Esto genera un archivo comprimido con la fecha correspondiente, listo para guardar en las ubicaciones descritas en la sección 3.
