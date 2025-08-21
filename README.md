# Sistema de cuentas del hogar

Proyecto inicial para registrar y comparar los gastos de dos personas.

## Uso

1. Instalar dependencias (no se requieren externas).
2. Ejecutar el servidor:
   ```bash
   npm start
   ```
3. Endpoints principales:
   - `POST /gastos`: registrar gasto `{usuario, categoria, montoCOP, descripcion?, fecha?}`.
   - `GET /gastos?usuario=Nombre&mes=YYYY-MM`: gastos de la persona en el mes.
   - `GET /reporte?mes=YYYY-MM`: todos los gastos del mes (para comparativo).
   - `GET /export?mes=YYYY-MM`: descarga un archivo `.xls` con los datos del mes.

Las categorías permitidas son: **Hogar**, **Antonia**, **Juanjo** y **Otro**.
