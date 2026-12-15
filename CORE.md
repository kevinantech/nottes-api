# Logica de Negocio

TODO: Listar funcionalidades con sus detalles sobre todo aquellas con mayor reglas y restricciones de negocio.

## Member

### Remove Member

TODO: Definir reglas. Ej: El usuario puede ser expulsado si tiene asignaciones? Debatirlo.

### Leave Project

TODO: Definir reglas. Ej: El usuario puede abandonar si tiene asignaciones? Abandonar el proyecto requiere ser aprobado por el owner? Debatirlo.

# Decisiones Tecnicas

### UC: Listar Proyectos

Para consultar los proyectos a los que pertenece un usuario, se optó por retornar la lista completa en lugar de implementar paginación por cursor u offset. Debido a que se diseño para máximo de 20 membresías por usuario, el volumen de datos es lo suficientemente ligero como para entregarse en una sola respuesta.

### Validaciones Fail-Fast

Para las validaciones de negocio se optó por un enfoque secuencial bajo el patrón Fail-Fast, descartando las consultas concurrentes o monolíticas para priorizar el rendimiento de la base de datos. Al ejecutar primero las verificaciones en memoria y las lecturas más ligeras, el flujo de ejecución se interrumpe de inmediato ante cualquier error, garantizando que las operaciones más pesadas solo se disparen cuando la transacción sea viable y evitando así un desperdicio innecesario de recursos.

### Abstracción de Reglas

En lugar de introducir estructuras condicionales repetitivas en varias funcionalidades, se optó por realizar abstracciones de las diferentes reglas de negocio en el sistema, centralizando la lógica de esa regla en un único punto, haciéndola mantenible y trazable.

### Políticas de Acceso a Nivel de Proyecto

En lugar de delegar los permisos a la base de datos, se decidió mantener toda la lógica de roles de los proyectos en el código del servidor. Esto permite tener las validaciones centralizadas y versionadas, además de facilitar muchísimo las pruebas unitarias sin pegarle a la base de datos. Esta decisión se tomó pensando que la estructura de roles es estática, es decir, al no prever cambios frecuentes en los permisos, construir un modelo dinámico y complejo en la capa de persistencia era un esfuerzo innecesario.

### Contenedor de DI

TSyringe por encima de Awilix e Inversify. Esto debido a que permite una integración muy limpia gracias a sus decoradores, brindando una experiencia de desarrollo bastante similar a la de NestJS. Si bien Awilix no requiere el uso de decoradores, su procesamiento inicial suele ser más lento debido a su funcionamiento interno, y la manera en como se definen claves de inyección puede introducir errores de seguridad durante el desarrollo. Mientras que Inversify, a pesar de ser una librería madura y ampliamente utilizada, resulta más pesada y su implementación contempla demasiado código repetitivo (boilerplate).

### Confianza en el ID del token

De forma general, en los casos de uso que requieren autenticación, no se validará el ID del usuario contra la base de datos. La regla es simple: si el ID viaja dentro del payload de un token firmado por el servidor, se asume que es completamente legítimo. Por esta misma razón, cuando acciones como crear una tarea o un proyecto requieran el identificador del dueño, este se tomará directamente del contexto de autenticación (el token) y no de los datos enviados por el cliente. Esta decisión se apoya en que, al menos en la versión actual, el sistema no contempla la desactivación ni el borrado de cuentas. Por lo tanto, si la firma del token es válida, el usuario también lo es. De esta manera, se garantiza la autoría real de las acciones y se evitan consultas innecesarias a la capa de persistencia.

**Nota técnica:** Esta decisión está acoplada al estado actual del sistema. Si el día de mañana se habilita la desactivación o borrado de usuarios, será necesario rastrear todos los casos de uso que extraen el ID del token y actualizar su lógica para validar primero en la base de datos que la cuenta correspondiente está activa.

### Alcance

Para el estado de las tareas decidi mantenerlo simple para el MVP, (TODO, IN_PROGRESS, DONE).

# GraphQL

- Como ventaja, la estructura que ofrece la API de GraphQL permite autodocumentar todas las operaciones ofrecidas del sistema de forma consistente, me recuerda a Swagger de cierta forma.

# A Implementar (Future)

- Permitir configurar los permisos que tiene un miembro dentro un proyecto. (Evaluar posible conflicto entre roles y permisos)
