# Reglas propuestas del negocio

**Estado:** las reglas de prevención de productos duplicados de este documento están aprobadas y son obligatorias antes de programar Productos. Las demás secciones conservan el estado indicado como reglas base, propuestas o pendientes. No son funcionalidades implementadas.

## Productos y prevención obligatoria de duplicados

**Estado:** regla de negocio aprobada y obligatoria antes de programar Productos. Las comparaciones se limitan al catálogo de la empresa activa y autorizada.

### Código de barras

- Cada producto pertenece a una empresa. Dentro de esa empresa, un código de barras normalizado solo puede pertenecer a un producto.
- Normalizar eliminando espacios accidentales al inicio/final y espacios internos accidentales antes de comparar; conservar el valor de presentación de forma consistente. La política concreta de normalización debe aplicarse igual en creación, edición, búsqueda y restricciones de persistencia.
- Si se escanea o escribe un código existente, mostrar el producto encontrado y permitir seleccionarlo; no crear otro producto con ese código.
- Un código igual puede existir en empresas diferentes.
- El backend valida en cada alta y cambio. La persistencia debe imponer unicidad por empresa y código normalizado, de modo que altas concurrentes no puedan duplicarlo.

### Nombres y atributos

- Antes de crear, buscar en el catálogo de la empresa coincidencias exactas y posibles coincidencias de nombre, normalizando mayúsculas/minúsculas y espacios.
- Si aparecen coincidencias iguales o parecidas, mostrarlas para revisión. Nombre igual por sí solo no bloquea la creación: pueden diferir marca, tamaño, presentación, unidad u otros atributos.
- Si coincide el código de barras, bloquear el duplicado y ofrecer seleccionar el producto existente.
- Si una combinación de atributos acordada como identificador inequívoco coincide, bloquear el duplicado. Los atributos y reglas exactos de esa combinación requieren aprobación antes de implementar esa regla.
- Si solo coincide el nombre, advertir y pedir confirmación explícita: seleccionar el existente o confirmar que se trata de otro producto. Guardar un producto distinto con nombre igual sigue permitido.
- Buscar por nombre y código de barras; agregar marca y presentación cuando esos campos y sus reglas queden definidos.

### Escaneo e importación futura

- Escanear un código existente muestra o abre el producto correspondiente dentro de la empresa autorizada.
- Si no existe, permitir iniciar el registro; al guardar, repetir validación de duplicados en backend.
- En futuras facturas/fotografías/PDF, primero buscar coincidencias por catálogo de la empresa, sugerirlas para revisión humana y permitir asociar la línea al producto existente. No crear automáticamente productos que probablemente existan. La persona usuaria confirma explícitamente la creación cuando no corresponda a un producto existente.

### Criterios verificables (aprobados)

- Dos productos de la misma empresa no pueden guardar el mismo código normalizado; un producto existente se ofrece para selección.
- Dos empresas distintas pueden usar el mismo código.
- Nombres iguales con marcas, tamaños, presentaciones o unidades distintas se muestran como coincidencia, pero no se bloquean únicamente por el nombre.
- Búsqueda de coincidencias encuentra nombres con diferencias de mayúsculas/minúsculas o espacios accidentales y no muestra datos de otras empresas.
- Dos altas simultáneas del mismo código en una empresa producen un solo producto; el otro intento recibe respuesta de duplicado y referencia seleccionable, sin crear una segunda fila.
- Escaneo existente abre/muestra el producto; escaneo desconocido inicia registro y la validación de guardado vuelve a detectar un alta concurrente.
- Ningún ID manipulado permite ver, seleccionar o asociar producto de otra empresa.
- Para una futura importación de factura, las coincidencias se sugieren para revisión, se puede asociar una línea a un producto existente y la creación nueva requiere confirmación explícita.

## Inventario

### Reglas base aprobadas

- Toda existencia corresponde a un negocio y a un producto de ese negocio.
- Cada entrada, salida y ajuste genera un registro trazable; no se corrige el pasado borrando movimientos.
- Una compra por sí sola no incrementa existencias. El aumento ocurre al registrar la recepción correspondiente.
- Las ventas descuentan existencias y las devoluciones siguen reglas explícitas.
- Se podrá comprar en presentaciones (por ejemplo, caja o bulto) y controlar cantidades en una unidad base cuando corresponda.
- La conversión de presentaciones se configura por producto. La conversión debe quedar determinada para cada operación aunque luego cambie la configuración.
- Se distinguen costo de compra, costo de inventario y precio de venta; no se deben tratar como un único valor.
- El stock mínimo se configura por producto y negocio.
- Los perecederos podrán controlarse por lote y fecha de vencimiento.
- Las operaciones concurrentes deben preservar cantidades correctas.
- Correcciones y anulaciones conservan trazabilidad y motivo.
- Inventario negativo se rechaza por defecto. Solo se habilitará mediante decisión explícita posterior y política definida.

### Propuestas de operación para revisión

- Mantener un libro inmutable de movimientos y obtener existencias sumando movimientos aceptados; se puede mantener una cifra de saldo para consulta si se reconcilia con el libro.
- Registrar ajustes con motivo, usuario, hora y valores anterior/nuevo o cantidad afectada.
- Registrar la unidad/presentación, cantidad ingresada, factor aplicado y cantidad base en la transacción, para preservar el cálculo histórico.
- Usar una operación atómica para validar disponibilidad y registrar una salida, evitando que dos ventas concurrentes consuman la misma existencia.
- Revertir una operación mediante movimiento compensatorio enlazado al original, en lugar de borrar o editar silenciosamente el historial.

### Decisiones adicionales pendientes

- Método para calcular costo de inventario (por ejemplo, promedio ponderado o FIFO), tratamiento de costos indirectos y momento de actualización del costo.
- Si se permiten fracciones, precisión decimal por unidad y reglas de redondeo.
- Si se reservará inventario antes de cerrar una venta y cómo expiran las reservas.
- Política para devoluciones sin recibo, productos dañados y reintegro a lote/stock disponible.
- Para qué productos es obligatorio el lote, método de asignación de salida (por ejemplo, FEFO), trazabilidad de lote y tratamiento de vencidos.
- Ajustes por conteo, aprobación de ajustes sensibles y manejo de inventario inicial.
- Si el stock mínimo genera solo alertas o también sugerencias de compra.

## Compras y recepción

### Propuestas

- Registrar proveedor, documento de compra, moneda, fechas, líneas, presentaciones, descuentos e impuestos como datos de la operación; configuración no significa que se hayan definido obligaciones fiscales.
- Separar el documento/orden de compra de las recepciones. Una compra podrá tener una o varias recepciones parciales; cada recepción aceptada incrementa únicamente las cantidades recibidas.
- Conservar pendientes por recibir y vincular cada línea recibida con su línea de compra.
- Una devolución a proveedor genera una transacción vinculada a la recepción o compra original y un movimiento de inventario de salida cuando la mercancía vuelve físicamente al proveedor. Ajustes contables/financieros se enlazan al documento correspondiente.
- Registrar quién creó, recibió, corrigió o anuló cada operación y por qué.
- Adjuntar fotografía/documento al negocio y a la compra correspondiente; el archivo no altera la operación por sí mismo.

### Decisiones pendientes

- Si se admiten compras sin proveedor conocido, órdenes antes de factura, varias monedas, pagos de compra y saldos por pagar.
- Reglas de descuento a nivel de línea o documento, acumulación, impuestos incluidos/excluidos y efecto sobre el costo.
- Documentos de compra válidos y campos requeridos. Los requisitos fiscales colombianos y la facturación electrónica deben validarse con asesoría competente antes de producción.

## Ventas, pagos y caja

### Propuestas

- Distinguir eventos: **registrar venta** crea el compromiso comercial y sus líneas; **recibir pago** registra un abono con método y referencia; **movimiento de caja** registra dinero que entra/sale de una caja abierta. Una venta fiada puede existir sin pago inmediato.
- Relacionar venta, pagos, movimiento de caja, deuda y movimientos de inventario mediante referencias explícitas. Una sola venta puede tener varios pagos.
- Un pago solo afecta caja si corresponde a dinero recibido en esa caja y sesión; otros medios o pagos diferidos se registran con su propio destino/estado.
- Cierre de caja compara saldo esperado con conteo declarado, registra diferencias y no reescribe pagos históricos.
- Devolución de cliente se vincula a la venta original cuando sea posible, registra cantidades devueltas, estado del producto, movimiento de inventario si corresponde y devolución/reintegro financiero por separado.
- Cancelar o corregir una venta confirmada genera reversos trazables y controles de permiso; borrador y transacción confirmada tienen estados distintos.
- Evitar duplicación ante reintentos mediante una política de idempotencia, pendiente de especificar en API.

### Decisiones pendientes

- Cuándo se confirma la venta y se descuenta stock, venta suspendida/reservada, y política ante falta de existencias.
- Medios de pago, pagos mixtos, cambio, redondeo, devoluciones parciales y reembolsos.
- Turnos/cajas concurrentes, arqueo, retiros, gastos, diferencias y permisos para reabrir cierres.
- Reglas de descuento, impuestos y precios; confirmar regulación aplicable antes de producción. No se fija aquí ningún requisito fiscal.

## Clientes, fiados y abonos

### Datos contemplados

Nombre completo; tipo y número de documento (incluida cédula); teléfono; relación con compras/ventas y deudas; vencimientos; abonos; saldo pendiente; historial de pagos y comprobantes; y, opcionalmente, garantías o prendas. Todo registro personal pertenece a una empresa y tiene acceso restringido.

### Reglas propuestas

- Una deuda nace de una venta fiada o del saldo financiado de una venta; se conserva referencia a la venta y al cliente.
- Cada abono es un registro independiente, inmutable en su historial, con monto, fecha, actor, medio/referencia y deuda(s) aplicadas.
- El saldo se obtiene de cargos menos abonos válidos y notas/reversiones trazables; recalcular saldo nunca elimina abonos anteriores.
- Las correcciones se hacen mediante reversión enlazada al abono equivocado y nuevo registro correcto, con motivo y permisos. Anular una deuda revierte el cargo relacionado, no borra su historial.
- Un pago superior al saldo no se aplicará automáticamente como saldo negativo. Propuesta: solicitar confirmación y registrar el excedente como crédito a favor separado o devolverlo; la política contable y su aplicación a deudas futuras requiere decisión.
- Pago parcial reduce el saldo pendiente y conserva el calendario/vencimiento restante según política por definir; pagos no identificados quedan pendientes de conciliación y no se asignan silenciosamente.
- El comprobante se asocia al abono y empresa, con permisos y retención pendientes de definir.

### Decisiones pendientes

- Si se permiten abonos distribuidos entre varias deudas y orden predeterminado de aplicación.
- Fechas de vencimiento, mora, recordatorios, límites de crédito, garantías/prendas, recibos y pagos superiores.
- Campos documentales obligatorios, acceso de cajeros y administradores, consentimiento, retención y tratamiento de datos personales conforme a normativa colombiana.

## Auditoría, corrección y requisitos por validar

Registrar actor, empresa, hora, tipo de operación, entidad afectada, resultado y motivo para acciones sensibles. Definir antes de producción protección contra alteración, retención, consulta y exportación de auditoría.

Deben validarse con usuarios de negocio: políticas de costos, inventario inicial, devoluciones, crédito, caja, y reglas de impuestos/facturación aplicables en Colombia. Las propuestas de este documento no sustituyen asesoría legal, contable o fiscal.


