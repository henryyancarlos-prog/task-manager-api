-- Tabla principal: tareas
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'en_progreso', 'completada')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Datos de ejemplo (opcional)
INSERT INTO tasks (title, description, status)
VALUES
    ('Configurar proyecto', 'Inicializar el repositorio y estructura base', 'completada'),
    ('Conectar PostgreSQL', 'Probar la conexion desde la API', 'en_progreso')
ON CONFLICT DO NOTHING;