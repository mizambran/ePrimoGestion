/**
 * ============================================================================
 * ARCHIVO: src/data/datosPrueba.js
 * DESCRIPCIÓN: Datos iniciales simulados (Mock DB) para E-PRIMO Gestión.
 * Contiene la estructura exacta que luego replicaremos en los esquemas de
 * Mongoose (MongoDB). Incluye fechas actuales (diciembre 2026) para que los
 * indicadores diarios, vencimientos y métricas de recompra funcionen desde
 * el primer arranque.
 * ============================================================================
 */

// 1. PLAN DE CUENTAS CONTABLES INICIAL
export const planCuentasInicial = [
  { codigo: '1.1.03', nombre: 'Anticipos a Proveedores', tipo: 'Activo' },
  { codigo: '4.1.01', nombre: 'Ventas de Equipos Celulares', tipo: 'Ingreso' },
  { codigo: '4.1.02', nombre: 'Ventas de Accesorios y Otros', tipo: 'Ingreso' },
  { codigo: '5.1.01', nombre: 'CMV - Costo Mercadería Vendida', tipo: 'CMV' },
  { codigo: '5.2.01', nombre: 'Repuestos y Mano de Obra Taller', tipo: 'Gasto' },
  { codigo: '5.2.02', nombre: 'Publicidad y Redes (Meta/Google)', tipo: 'Gasto' },
  { codigo: '5.2.03', nombre: 'Fletes, Logística y Embalaje', tipo: 'Gasto' },
  { codigo: '5.2.04', nombre: 'Alquiler y Servicios del Local', tipo: 'Gasto' }
];

// 2. CLIENTES (40 registros con edad y zona para segmentación en Dashboard)
export const clientesIniciales = [
  { id: 'C01', nombre: 'Consumidor Final', dniCuit: '00000000', telefono: '-', edad: 30, zona: 'San Miguel Centro', fechaAlta: '2026-08-01' },
  { id: 'C02', nombre: 'Lucas Fernández', dniCuit: '34890123', telefono: '3815442211', edad: 32, zona: 'Yerba Buena', fechaAlta: '2026-08-10' },
  { id: 'C03', nombre: 'Sofía Martínez', dniCuit: '38112233', telefono: '3816778899', edad: 28, zona: 'Barrio Norte', fechaAlta: '2026-08-15' },
  { id: 'C04', nombre: 'Martín Herrera', dniCuit: '31456789', telefono: '3814123456', edad: 39, zona: 'Tafí Viejo', fechaAlta: '2026-08-20' },
  { id: 'C05', nombre: 'Valentina Gómez', dniCuit: '41234567', telefono: '3815987654', edad: 24, zona: 'Barrio Sur', fechaAlta: '2026-08-25' },
  { id: 'C06', nombre: 'Diego Morales', dniCuit: '29876543', telefono: '3816112233', edad: 43, zona: 'Concepción', fechaAlta: '2026-09-01' },
  { id: 'C07', nombre: 'Camila Rojas', dniCuit: '39555444', telefono: '3815334455', edad: 26, zona: 'Yerba Buena', fechaAlta: '2026-09-04' },
  { id: 'C08', nombre: 'Facundo Pérez', dniCuit: '36777888', telefono: '3814667788', edad: 30, zona: 'San Miguel Centro', fechaAlta: '2026-09-08' },
  { id: 'C09', nombre: 'Florencia Díaz', dniCuit: '37999000', telefono: '3815221100', edad: 29, zona: 'Banda del Río Salí', fechaAlta: '2026-09-12' },
  { id: 'C10', nombre: 'Gonzalo Sosa', dniCuit: '33222111', telefono: '3816445566', edad: 35, zona: 'Barrio Norte', fechaAlta: '2026-09-15' },
  { id: 'C11', nombre: 'María Laura Paz', dniCuit: '27654321', telefono: '3814998877', edad: 47, zona: 'Yerba Buena', fechaAlta: '2026-09-18' },
  { id: 'C12', nombre: 'Nicolás Medina', dniCuit: '42888999', telefono: '3815776655', edad: 22, zona: 'Alderetes', fechaAlta: '2026-09-21' },
  { id: 'C13', nombre: 'Agustina Silva', dniCuit: '40111222', telefono: '3816332211', edad: 25, zona: 'Barrio Sur', fechaAlta: '2026-09-25' },
  { id: 'C14', nombre: 'Sebastián Ruiz', dniCuit: '32444333', telefono: '3814556677', edad: 37, zona: 'Lules', fechaAlta: '2026-09-28' },
  { id: 'C15', nombre: 'Julieta Castro', dniCuit: '38666555', telefono: '3815889900', edad: 27, zona: 'San Miguel Centro', fechaAlta: '2026-10-01' },
  { id: 'C16', nombre: 'Emiliano Torres', dniCuit: '35123987', telefono: '3816223344', edad: 31, zona: 'Tafí Viejo', fechaAlta: '2026-10-03' },
  { id: 'C17', nombre: 'Romina Álvarez', dniCuit: '30987123', telefono: '3814778899', edad: 41, zona: 'Monteros', fechaAlta: '2026-10-06' },
  { id: 'C18', nombre: 'Matías Romero', dniCuit: '43555666', telefono: '3815112299', edad: 21, zona: 'Barrio Norte', fechaAlta: '2026-10-09' },
  { id: 'C19', nombre: 'Carolina Navarro', dniCuit: '34222888', telefono: '3816990011', edad: 33, zona: 'Yerba Buena', fechaAlta: '2026-10-12' },
  { id: 'C20', nombre: 'Ignacio Acosta', dniCuit: '28333444', telefono: '3814334411', edad: 45, zona: 'Concepción', fechaAlta: '2026-10-15' },
  { id: 'C21', nombre: 'Micaela Benítez', dniCuit: '41999888', telefono: '3815665544', edad: 23, zona: 'Banda del Río Salí', fechaAlta: '2026-10-18' },
  { id: 'C22', nombre: 'Rodrigo Vargas', dniCuit: '36111999', telefono: '3816887766', edad: 30, zona: 'San Miguel Centro', fechaAlta: '2026-10-21' },
  { id: 'C23', nombre: 'Paula Molina', dniCuit: '37444555', telefono: '3814223311', edad: 29, zona: 'Barrio Sur', fechaAlta: '2026-10-24' },
  { id: 'C24', nombre: 'Esteban Cabrera', dniCuit: '26777111', telefono: '3815443322', edad: 51, zona: 'Yerba Buena', fechaAlta: '2026-10-27' },
  { id: 'C25', nombre: 'Lucía Pereyra', dniCuit: '39888777', telefono: '3816554433', edad: 26, zona: 'Tafí Viejo', fechaAlta: '2026-10-30' },
  { id: 'C26', nombre: 'Joaquín Ortiz', dniCuit: '44111333', telefono: '3814887755', edad: 20, zona: 'Alderetes', fechaAlta: '2026-11-02' },
  { id: 'C27', nombre: 'Natalia Quiroga', dniCuit: '33666999', telefono: '3815991122', edad: 34, zona: 'Barrio Norte', fechaAlta: '2026-11-05' },
  { id: 'C28', nombre: 'Hernán Giménez', dniCuit: '31888222', telefono: '3816119988', edad: 38, zona: 'Lules', fechaAlta: '2026-11-08' },
  { id: 'C29', nombre: 'Daniela Juárez', dniCuit: '35777444', telefono: '3814661122', edad: 31, zona: 'San Miguel Centro', fechaAlta: '2026-11-11' },
  { id: 'C30', nombre: 'Pablo Contreras', dniCuit: '25999333', telefono: '3815228899', edad: 54, zona: 'Yerba Buena', fechaAlta: '2026-11-14' },
  { id: 'C31', nombre: 'Antonella Figueroa', dniCuit: '40555111', telefono: '3816449900', edad: 25, zona: 'Barrio Sur', fechaAlta: '2026-11-17' },
  { id: 'C32', nombre: 'Leandro Ibáñez', dniCuit: '37222666', telefono: '3814339988', edad: 29, zona: 'Monteros', fechaAlta: '2026-11-20' },
  { id: 'C33', nombre: 'Victoria Ferreyra', dniCuit: '38999444', telefono: '3815771133', edad: 27, zona: 'Yerba Buena', fechaAlta: '2026-11-23' },
  { id: 'C34', nombre: 'Cristian Villalba', dniCuit: '32111777', telefono: '3816228877', edad: 37, zona: 'Banda del Río Salí', fechaAlta: '2026-11-26' },
  { id: 'C35', nombre: 'Melina Santillán', dniCuit: '41666222', telefono: '3814992244', edad: 24, zona: 'Barrio Norte', fechaAlta: '2026-11-29' },
  { id: 'C36', nombre: 'Ramiro Coronel', dniCuit: '34555888', telefono: '3815337799', edad: 33, zona: 'San Miguel Centro', fechaAlta: '2026-12-02' },
  { id: 'C37', nombre: 'Rocío Maldonado', dniCuit: '39111555', telefono: '3816881144', edad: 26, zona: 'Tafí Viejo', fechaAlta: '2026-12-05' },
  { id: 'C38', nombre: 'Maximiliano Luna', dniCuit: '30444999', telefono: '3814116688', edad: 41, zona: 'Concepción', fechaAlta: '2026-12-08' },
  { id: 'C39', nombre: 'Belén Carrizo', dniCuit: '42333777', telefono: '3815559922', edad: 22, zona: 'Yerba Buena', fechaAlta: '2026-12-11' },
  { id: 'C40', nombre: 'Alejandro Maidana', dniCuit: '28999666', telefono: '3816773355', edad: 45, zona: 'San Miguel Centro', fechaAlta: '2026-12-15' }
];

// 3. PROVEEDORES (40 registros con saldos a favor / anticipos disponibles)
export const proveedoresIniciales = [
  { id: 'P01', razonSocial: 'Importadora Norte Mobile SRL', cuit: '30-71458963-2', telefono: '1145678901', zona: 'CABA / Envíos NOA', saldoAnticipo: 350000 },
  { id: 'P02', razonSocial: 'TecnoMayorista Tucumán SA', cuit: '30-71892345-8', telefono: '3814219876', zona: 'San Miguel de Tucumán', saldoAnticipo: 180000 },
  { id: 'P03', razonSocial: 'Repuestos GSM Pro', cuit: '20-33456789-4', telefono: '3815321654', zona: 'San Miguel de Tucumán', saldoAnticipo: 45000 },
  { id: 'P04', razonSocial: 'Apple Wholesale Argentina', cuit: '30-71654321-9', telefono: '1158963214', zona: 'CABA', saldoAnticipo: 600000 },
  { id: 'P05', razonSocial: 'Distribuidora Celular NOA', cuit: '30-71239874-5', telefono: '3814569823', zona: 'Yerba Buena', saldoAnticipo: 0 },
  { id: 'P06', razonSocial: 'Insumos y Módulos Express', cuit: '27-29874563-1', telefono: '3816123987', zona: 'San Miguel de Tucumán', saldoAnticipo: 25000 },
  { id: 'P07', razonSocial: 'Samsung Partner Distribuciones', cuit: '30-70987654-3', telefono: '1147896541', zona: 'Córdoba', saldoAnticipo: 420000 },
  { id: 'P08', razonSocial: 'Motorola Oficial Mayorista', cuit: '30-71112233-7', telefono: '1143218765', zona: 'Buenos Aires', saldoAnticipo: 0 },
  { id: 'P09', razonSocial: 'Xiaomi Store Mayorista', cuit: '30-71556677-1', telefono: '3514789654', zona: 'Córdoba', saldoAnticipo: 150000 },
  { id: 'P10', razonSocial: 'Global Tech Importaciones', cuit: '30-71998877-6', telefono: '1165478932', zona: 'CABA', saldoAnticipo: 0 },
  { id: 'P11', razonSocial: 'Baterías y Pines del Norte', cuit: '20-31654987-2', telefono: '3815447788', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P12', razonSocial: 'Accesorios Full Glass SRL', cuit: '30-71334455-9', telefono: '3814889966', zona: 'San Miguel de Tucumán', saldoAnticipo: 30000 },
  { id: 'P13', razonSocial: 'Logistics NOA Express', cuit: '30-70889900-4', telefono: '3814223399', zona: 'Alderetes', saldoAnticipo: 0 },
  { id: 'P14', razonSocial: 'iPhone Refurbished Direct', cuit: '30-71774411-8', telefono: '1152369874', zona: 'CABA', saldoAnticipo: 500000 },
  { id: 'P15', razonSocial: 'Microelectrónica Tucumán', cuit: '20-34987123-5', telefono: '3816774411', zona: 'Barrio Sur', saldoAnticipo: 0 },
  { id: 'P16', razonSocial: 'Andes Mobile Wholesale', cuit: '30-71441122-0', telefono: '3874561239', zona: 'Salta', saldoAnticipo: 0 },
  { id: 'P17', razonSocial: 'SmartTech Mayorista SRL', cuit: '30-71663322-4', telefono: '3814991144', zona: 'San Miguel de Tucumán', saldoAnticipo: 120000 },
  { id: 'P18', razonSocial: 'Pantallas Originales ARG', cuit: '30-71885522-7', telefono: '1149632587', zona: 'CABA', saldoAnticipo: 0 },
  { id: 'P19', razonSocial: 'Digital Point Distribuidora', cuit: '30-71225588-3', telefono: '3815114477', zona: 'Yerba Buena', saldoAnticipo: 0 },
  { id: 'P20', razonSocial: 'Central GSM Mayorista', cuit: '30-71993311-2', telefono: '3515698741', zona: 'Córdoba', saldoAnticipo: 95000 },
  { id: 'P21', razonSocial: 'Norte Celulares y Más', cuit: '20-30123456-8', telefono: '3814336699', zona: 'Tafí Viejo', saldoAnticipo: 0 },
  { id: 'P22', razonSocial: 'Importadora Pacífico SRL', cuit: '30-71447788-5', telefono: '1147418529', zona: 'CABA', saldoAnticipo: 0 },
  { id: 'P23', razonSocial: 'Cargadores y Cables Pro', cuit: '27-32654789-9', telefono: '3816558822', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P24', razonSocial: 'TecnoSur Distribuciones', cuit: '30-71559933-6', telefono: '3865421369', zona: 'Concepción', saldoAnticipo: 0 },
  { id: 'P25', razonSocial: 'Prime Devices Argentina', cuit: '30-71882299-1', telefono: '1153698521', zona: 'Buenos Aires', saldoAnticipo: 250000 },
  { id: 'P26', razonSocial: 'Sistemas y Software POS', cuit: '30-71001122-4', telefono: '3814112233', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P27', razonSocial: 'ElectroLules Mayorista', cuit: '20-28963741-3', telefono: '3814812345', zona: 'Lules', saldoAnticipo: 0 },
  { id: 'P28', razonSocial: 'Insumos Taller 24/7', cuit: '20-35741852-6', telefono: '3815963258', zona: 'Barrio Norte', saldoAnticipo: 15000 },
  { id: 'P29', razonSocial: 'MegaImport Mobile SA', cuit: '30-71369258-7', telefono: '1148529637', zona: 'CABA', saldoAnticipo: 0 },
  { id: 'P30', razonSocial: 'Distribuidora Santiago', cuit: '30-71258147-9', telefono: '3854219874', zona: 'Santiago del Estero', saldoAnticipo: 0 },
  { id: 'P31', razonSocial: 'Alpha Tech Compras', cuit: '30-71951753-2', telefono: '3816321456', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P32', razonSocial: 'Servicio Técnico Aliado', cuit: '20-36852963-1', telefono: '3815741963', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P33', razonSocial: 'FundaMania Mayorista', cuit: '27-34159753-8', telefono: '3814654321', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P34', razonSocial: 'Mobile Hub Córdoba', cuit: '30-71753951-4', telefono: '3514123698', zona: 'Córdoba', saldoAnticipo: 0 },
  { id: 'P35', razonSocial: 'Importaciones del Litoral', cuit: '30-71852741-6', telefono: '3414569871', zona: 'Rosario', saldoAnticipo: 0 },
  { id: 'P36', razonSocial: 'Cables & Audio Tucumán', cuit: '20-31951357-0', telefono: '3814789123', zona: 'Banda del Río Salí', saldoAnticipo: 0 },
  { id: 'P37', razonSocial: 'NextGen Devices SRL', cuit: '30-71654987-5', telefono: '1157894561', zona: 'CABA', saldoAnticipo: 100000 },
  { id: 'P38', razonSocial: 'Proveedor Local Usados A', cuit: '20-33987456-2', telefono: '3815123789', zona: 'Yerba Buena', saldoAnticipo: 0 },
  { id: 'P39', razonSocial: 'Proveedor Local Usados B', cuit: '20-32456123-7', telefono: '3816987123', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 },
  { id: 'P40', razonSocial: 'Embalajes y Cajas NOA', cuit: '30-70654321-8', telefono: '3814456789', zona: 'San Miguel de Tucumán', saldoAnticipo: 0 }
];

// 4. ARTÍCULOS / DISPOSITIVOS CON TRAZABILIDAD POR IMEI (42 unidades)
// Incluye equipos ingresados por Compra, Permuta de cliente y Carga Manual
export const articulosIniciales = [
  // --- VENDIDOS (24 unidades con ciclo completo trazable) ---
  { id: 'A01', codigo: 'CEL-IP13-128', modelo: 'iPhone 13 128GB Midnight', marca: 'Apple', imei: '354899221144001', origen: 'Compra Proveedor', origenDetalle: 'Apple Wholesale Argentina (FC01)', fechaIngreso: '2026-10-02', costoCompra: 510000, precioVenta: 760000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A02', codigo: 'CEL-IP13-128', modelo: 'iPhone 13 128GB Starlight', marca: 'Apple', imei: '354899221144002', origen: 'Compra Proveedor', origenDetalle: 'Apple Wholesale Argentina (FC01)', fechaIngreso: '2026-10-02', costoCompra: 515000, precioVenta: 765000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A03', codigo: 'CEL-IP14-128', modelo: 'iPhone 14 128GB Purple', marca: 'Apple', imei: '354899221144003', origen: 'Compra Proveedor', origenDetalle: 'iPhone Refurbished Direct (FC02)', fechaIngreso: '2026-10-05', costoCompra: 610000, precioVenta: 890000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A04', codigo: 'CEL-IP15-128', modelo: 'iPhone 15 128GB Black', marca: 'Apple', imei: '354899221144004', origen: 'Compra Proveedor', origenDetalle: 'Importadora Norte Mobile SRL (FC03)', fechaIngreso: '2026-10-08', costoCompra: 780000, precioVenta: 1120000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A05', codigo: 'CEL-S23-256', modelo: 'Samsung Galaxy S23 256GB', marca: 'Samsung', imei: '351900112233005', origen: 'Compra Proveedor', origenDetalle: 'Samsung Partner Distribuciones (FC04)', fechaIngreso: '2026-10-10', costoCompra: 560000, precioVenta: 820000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A06', codigo: 'CEL-A55-256', modelo: 'Samsung Galaxy A55 5G 256GB', marca: 'Samsung', imei: '351900112233006', origen: 'Compra Proveedor', origenDetalle: 'TecnoMayorista Tucumán SA (FC05)', fechaIngreso: '2026-10-12', costoCompra: 360000, precioVenta: 530000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A07', codigo: 'CEL-A55-256', modelo: 'Samsung Galaxy A55 5G 256GB', marca: 'Samsung', imei: '351900112233007', origen: 'Compra Proveedor', origenDetalle: 'TecnoMayorista Tucumán SA (FC05)', fechaIngreso: '2026-10-12', costoCompra: 360000, precioVenta: 535000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A08', codigo: 'CEL-M23-128', modelo: 'Samsung Galaxy M23 5G', marca: 'Samsung', imei: '351900112233008', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Lucas Fernández (V01)', fechaIngreso: '2026-10-15', costoCompra: 165000, precioVenta: 295000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A09', codigo: 'CEL-ED40-256', modelo: 'Motorola Edge 40 Neo 256GB', marca: 'Motorola', imei: '357711998822009', origen: 'Compra Proveedor', origenDetalle: 'Motorola Oficial Mayorista (FC06)', fechaIngreso: '2026-10-18', costoCompra: 245000, precioVenta: 385000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A10', codigo: 'CEL-G84-256', modelo: 'Motorola Moto G84 5G 256GB', marca: 'Motorola', imei: '357711998822010', origen: 'Compra Proveedor', origenDetalle: 'Distribuidora Celular NOA (FC07)', fechaIngreso: '2026-10-20', costoCompra: 215000, precioVenta: 340000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A11', codigo: 'CEL-RN13-256', modelo: 'Xiaomi Redmi Note 13 Pro 256GB', marca: 'Xiaomi', imei: '864210987654011', origen: 'Compra Proveedor', origenDetalle: 'Xiaomi Store Mayorista (FC08)', fechaIngreso: '2026-10-22', costoCompra: 255000, precioVenta: 395000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A12', codigo: 'CEL-IP11-128', modelo: 'iPhone 11 128GB White', marca: 'Apple', imei: '354899221144012', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Sofía Martínez (V03)', fechaIngreso: '2026-10-25', costoCompra: 290000, precioVenta: 450000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A13', codigo: 'CEL-IP13-128', modelo: 'iPhone 13 128GB Blue', marca: 'Apple', imei: '354899221144013', origen: 'Compra Proveedor', origenDetalle: 'Prime Devices Argentina (FC09)', fechaIngreso: '2026-10-28', costoCompra: 520000, precioVenta: 770000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A14', codigo: 'CEL-S24-256', modelo: 'Samsung Galaxy S24 256GB', marca: 'Samsung', imei: '351900112233014', origen: 'Compra Proveedor', origenDetalle: 'Samsung Partner Distribuciones (FC10)', fechaIngreso: '2026-11-01', costoCompra: 740000, precioVenta: 1050000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A15', codigo: 'CEL-IP12-128', modelo: 'iPhone 12 128GB Black', marca: 'Apple', imei: '354899221144015', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Martín Herrera (V04)', fechaIngreso: '2026-11-04', costoCompra: 370000, precioVenta: 560000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A16', codigo: 'CEL-A35-128', modelo: 'Samsung Galaxy A35 5G 128GB', marca: 'Samsung', imei: '351900112233016', origen: 'Compra Proveedor', origenDetalle: 'TecnoMayorista Tucumán SA (FC11)', fechaIngreso: '2026-11-07', costoCompra: 280000, precioVenta: 420000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A17', codigo: 'CEL-ED50-256', modelo: 'Motorola Edge 50 Fusion 256GB', marca: 'Motorola', imei: '357711998822017', origen: 'Compra Proveedor', origenDetalle: 'Motorola Oficial Mayorista (FC12)', fechaIngreso: '2026-11-10', costoCompra: 330000, precioVenta: 495000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A18', codigo: 'CEL-IP14P-256', modelo: 'iPhone 14 Pro 256GB Deep Purple', marca: 'Apple', imei: '354899221144018', origen: 'Compra Proveedor', origenDetalle: 'Apple Wholesale Argentina (FC13)', fechaIngreso: '2026-11-14', costoCompra: 790000, precioVenta: 1150000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A19', codigo: 'CEL-POCO-256', modelo: 'Xiaomi Poco X6 Pro 5G 256GB', marca: 'Xiaomi', imei: '864210987654019', origen: 'Compra Proveedor', origenDetalle: 'Xiaomi Store Mayorista (FC14)', fechaIngreso: '2026-11-18', costoCompra: 310000, precioVenta: 465000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A20', codigo: 'CEL-IP13-128', modelo: 'iPhone 13 128GB Green', marca: 'Apple', imei: '354899221144020', origen: 'Compra Proveedor', origenDetalle: 'Importadora Norte Mobile SRL (FC15)', fechaIngreso: '2026-11-21', costoCompra: 525000, precioVenta: 775000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A21', codigo: 'CEL-A55-256', modelo: 'Samsung Galaxy A55 5G 256GB', marca: 'Samsung', imei: '351900112233021', origen: 'Compra Proveedor', origenDetalle: 'SmartTech Mayorista SRL (FC16)', fechaIngreso: '2026-11-25', costoCompra: 365000, precioVenta: 540000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A22', codigo: 'CEL-G54-256', modelo: 'Motorola Moto G54 5G 256GB', marca: 'Motorola', imei: '357711998822022', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Gonzalo Sosa (V10)', fechaIngreso: '2026-11-28', costoCompra: 155000, precioVenta: 265000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A23', codigo: 'CEL-IP15-128', modelo: 'iPhone 15 128GB Blue', marca: 'Apple', imei: '354899221144023', origen: 'Compra Proveedor', origenDetalle: 'Apple Wholesale Argentina (FC17)', fechaIngreso: '2026-12-01', costoCompra: 785000, precioVenta: 1130000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A24', codigo: 'CEL-S23FE-128', modelo: 'Samsung Galaxy S23 FE 128GB', marca: 'Samsung', imei: '351900112233024', origen: 'Compra Proveedor', origenDetalle: 'Distribuidora Celular NOA (FC18)', fechaIngreso: '2026-12-04', costoCompra: 440000, precioVenta: 650000, estado: 'Vendido', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },

  // --- DISPONIBLES EN STOCK (12 unidades listas para vender) ---
  { id: 'A25', codigo: 'CEL-IP13-128', modelo: 'iPhone 13 128GB Pink', marca: 'Apple', imei: '354899221144025', origen: 'Compra Proveedor', origenDetalle: 'iPhone Refurbished Direct (FC19)', fechaIngreso: '2026-12-06', costoCompra: 520000, precioVenta: 765000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A26', codigo: 'CEL-IP14-128', modelo: 'iPhone 14 128GB Midnight', marca: 'Apple', imei: '354899221144026', origen: 'Compra Proveedor', origenDetalle: 'Importadora Norte Mobile SRL (FC20)', fechaIngreso: '2026-12-08', costoCompra: 615000, precioVenta: 895000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A27', codigo: 'CEL-IP15P-256', modelo: 'iPhone 15 Pro 256GB Natural Titanium', marca: 'Apple', imei: '354899221144027', origen: 'Compra Proveedor', origenDetalle: 'Apple Wholesale Argentina (FC21)', fechaIngreso: '2026-12-09', costoCompra: 980000, precioVenta: 1390000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A28', codigo: 'CEL-S24U-256', modelo: 'Samsung Galaxy S24 Ultra 256GB', marca: 'Samsung', imei: '351900112233028', origen: 'Compra Proveedor', origenDetalle: 'Samsung Partner Distribuciones (FC22)', fechaIngreso: '2026-12-10', costoCompra: 1020000, precioVenta: 1450000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A29', codigo: 'CEL-A55-256', modelo: 'Samsung Galaxy A55 5G 256GB Iceblue', marca: 'Samsung', imei: '351900112233029', origen: 'Compra Proveedor', origenDetalle: 'TecnoMayorista Tucumán SA (FC23)', fechaIngreso: '2026-12-11', costoCompra: 365000, precioVenta: 540000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A30', codigo: 'CEL-A15-128', modelo: 'Samsung Galaxy A15 128GB', marca: 'Samsung', imei: '351900112233030', origen: 'Carga Manual', origenDetalle: 'Alta directa inventario', fechaIngreso: '2026-12-12', costoCompra: 195000, precioVenta: 295000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A31', codigo: 'CEL-ED40-256', modelo: 'Motorola Edge 40 Neo Black', marca: 'Motorola', imei: '357711998822031', origen: 'Compra Proveedor', origenDetalle: 'Motorola Oficial Mayorista (FC24)', fechaIngreso: '2026-12-12', costoCompra: 245000, precioVenta: 385000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A32', codigo: 'CEL-G84-256', modelo: 'Motorola Moto G84 5G Viva Magenta', marca: 'Motorola', imei: '357711998822032', origen: 'Compra Proveedor', origenDetalle: 'Distribuidora Celular NOA (FC25)', fechaIngreso: '2026-12-13', costoCompra: 215000, precioVenta: 345000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A33', codigo: 'CEL-RN13-256', modelo: 'Xiaomi Redmi Note 13 Pro+ 512GB', marca: 'Xiaomi', imei: '864210987654033', origen: 'Compra Proveedor', origenDetalle: 'Xiaomi Store Mayorista (FC26)', fechaIngreso: '2026-12-14', costoCompra: 340000, precioVenta: 510000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A34', codigo: 'CEL-IP12-64', modelo: 'iPhone 12 64GB Blue (Usado Sel.)', marca: 'Apple', imei: '354899221144034', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Carolina Navarro (V35)', fechaIngreso: '2026-12-15', costoCompra: 330000, precioVenta: 495000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A35', codigo: 'CEL-IP13-128', modelo: 'iPhone 13 128GB Midnight', marca: 'Apple', imei: '354899221144035', origen: 'Compra Proveedor', origenDetalle: 'NextGen Devices SRL (FC27)', fechaIngreso: '2026-12-16', costoCompra: 525000, precioVenta: 770000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A36', codigo: 'CEL-A35-128', modelo: 'Samsung Galaxy A35 5G Lilac', marca: 'Samsung', imei: '351900112233036', origen: 'Compra Proveedor', origenDetalle: 'SmartTech Mayorista SRL (FC28)', fechaIngreso: '2026-12-17', costoCompra: 285000, precioVenta: 425000, estado: 'Disponible', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },

  // --- EN TALLER (6 unidades recibidas en permuta o lote usado en reacondicionamiento) ---
  { id: 'A37', codigo: 'CEL-IP12-128', modelo: 'iPhone 12 128GB White (Permuta)', marca: 'Apple', imei: '354899221144037', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Lucas Fernández (V38)', fechaIngreso: '2026-12-14', costoCompra: 340000, precioVenta: 540000, estado: 'En Taller', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A38', codigo: 'CEL-IP11-64', modelo: 'iPhone 11 64GB Black (Permuta)', marca: 'Apple', imei: '354899221144038', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Ramiro Coronel (V39)', fechaIngreso: '2026-12-15', costoCompra: 240000, precioVenta: 410000, estado: 'En Taller', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A39', codigo: 'CEL-S22-128', modelo: 'Samsung Galaxy S22 128GB (Permuta)', marca: 'Samsung', imei: '351900112233039', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Alejandro Maidana (V40)', fechaIngreso: '2026-12-16', costoCompra: 310000, precioVenta: 490000, estado: 'En Taller', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A40', codigo: 'CEL-G72-128', modelo: 'Motorola Moto G72 128GB', marca: 'Motorola', imei: '357711998822040', origen: 'Compra Proveedor', origenDetalle: 'Proveedor Local Usados A (FC39)', fechaIngreso: '2026-12-17', costoCompra: 130000, precioVenta: 235000, estado: 'En Taller', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A41', codigo: 'CEL-IP13M-128', modelo: 'iPhone 13 Mini 128GB Red (Permuta)', marca: 'Apple', imei: '354899221144041', origen: 'Permuta Cliente', origenDetalle: 'Permuta de Belén Carrizo (V41)', fechaIngreso: '2026-12-18', costoCompra: 410000, precioVenta: 630000, estado: 'En Taller', ctaCmv: '5.1.01', ctaVenta: '4.1.01' },
  { id: 'A42', codigo: 'CEL-RN12-128', modelo: 'Xiaomi Redmi Note 12 128GB', marca: 'Xiaomi', imei: '864210987654042', origen: 'Compra Proveedor', origenDetalle: 'Proveedor Local Usados B (FC40)', fechaIngreso: '2026-12-18', costoCompra: 145000, precioVenta: 245000, estado: 'En Taller', ctaCmv: '5.1.01', ctaVenta: '4.1.01' }
];

// 5. GASTOS DE REACONDICIONAMIENTO POR DISPOSITIVO Y GASTOS GENERALES (30 registros)
export const gastosIniciales = [
  { id: 'G01', articuloId: 'A01', imei: '354899221144001', concepto: 'Cambio batería 100% + sellado', fecha: '2026-10-03', monto: 38000, cuentaCodigo: '5.2.01' },
  { id: 'G02', articuloId: 'A02', imei: '354899221144002', concepto: 'Vidrio templado + limpieza ultrasónica', fecha: '2026-10-03', monto: 8500, cuentaCodigo: '5.2.01' },
  { id: 'G03', articuloId: 'A03', imei: '354899221144003', concepto: 'Service preventivo + funda silicona', fecha: '2026-10-06', monto: 12000, cuentaCodigo: '5.2.01' },
  { id: 'G04', articuloId: 'A05', imei: '351900112233005', concepto: 'Flex de carga + mano de obra', fecha: '2026-10-11', monto: 22000, cuentaCodigo: '5.2.01' },
  { id: 'G05', articuloId: 'A08', imei: '351900112233008', concepto: 'Pin de carga + limpieza (Permuta)', fecha: '2026-10-16', monto: 19500, cuentaCodigo: '5.2.01' },
  { id: 'G06', articuloId: 'A09', imei: '357711998822009', concepto: 'Hidrogel pantalla + testeo', fecha: '2026-10-19', monto: 7000, cuentaCodigo: '5.2.01' },
  { id: 'G07', articuloId: 'A12', imei: '354899221144012', concepto: 'Batería nueva + parlante auricular', fecha: '2026-10-26', monto: 42000, cuentaCodigo: '5.2.01' },
  { id: 'G08', articuloId: 'A13', imei: '354899221144013', concepto: 'Reemplazo tapa trasera láser', fecha: '2026-10-29', monto: 35000, cuentaCodigo: '5.2.01' },
  { id: 'G09', articuloId: 'A15', imei: '354899221144015', concepto: 'Módulo pantalla OLED + mano de obra', fecha: '2026-11-05', monto: 78000, cuentaCodigo: '5.2.01' },
  { id: 'G10', articuloId: 'A18', imei: '354899221144018', concepto: 'Service completo + cable USB-C', fecha: '2026-11-15', monto: 16000, cuentaCodigo: '5.2.01' },
  { id: 'G11', articuloId: 'A20', imei: '354899221144020', concepto: 'Cambio batería original', fecha: '2026-11-22', monto: 41000, cuentaCodigo: '5.2.01' },
  { id: 'G12', articuloId: 'A22', imei: '357711998822022', concepto: 'Limpieza placa + templado', fecha: '2026-11-29', monto: 11000, cuentaCodigo: '5.2.01' },
  { id: 'G13', articuloId: 'A25', imei: '354899221144025', concepto: 'Batería nueva + testeo FaceID', fecha: '2026-12-07', monto: 39000, cuentaCodigo: '5.2.01' },
  { id: 'G14', articuloId: 'A34', imei: '354899221144034', concepto: 'Pulido marco + batería nueva', fecha: '2026-12-16', monto: 36000, cuentaCodigo: '5.2.01' },
  { id: 'G15', articuloId: 'A37', imei: '354899221144037', concepto: 'Cambio módulo pantalla (En curso)', fecha: '2026-12-15', monto: 75000, cuentaCodigo: '5.2.01' },
  { id: 'G16', articuloId: 'A38', imei: '354899221144038', concepto: 'Batería + pin de carga (En curso)', fecha: '2026-12-16', monto: 34000, cuentaCodigo: '5.2.01' },
  { id: 'G17', articuloId: 'A39', imei: '351900112233039', concepto: 'Tapa trasera + flex encendido', fecha: '2026-12-17', monto: 28000, cuentaCodigo: '5.2.01' },
  { id: 'G18', articuloId: 'A40', imei: '357711998822040', concepto: 'Módulo pantalla completo', fecha: '2026-12-17', monto: 42000, cuentaCodigo: '5.2.01' },
  { id: 'G19', articuloId: 'A41', imei: '354899221144041', concepto: 'Batería iPhone 13 Mini + sello', fecha: '2026-12-18', monto: 44000, cuentaCodigo: '5.2.01' },
  { id: 'G20', articuloId: 'A42', imei: '864210987654042', concepto: 'Pin de carga + micrófono', fecha: '2026-12-18', monto: 18500, cuentaCodigo: '5.2.01' },
  { id: 'G21', articuloId: 'A04', imei: '354899221144004', concepto: 'Funda MagSafe + templado regalo', fecha: '2026-10-09', monto: 14000, cuentaCodigo: '5.2.01' },
  { id: 'G22', articuloId: 'A14', imei: '351900112233014', concepto: 'Cargador 25W + templado', fecha: '2026-11-02', monto: 19000, cuentaCodigo: '5.2.01' },
  { id: 'G23', articuloId: 'A23', imei: '354899221144023', concepto: 'Templado cámara + pantalla', fecha: '2026-12-02', monto: 11500, cuentaCodigo: '5.2.01' },
  { id: 'G24', articuloId: 'A24', imei: '351900112233024', concepto: 'Service software + limpieza', fecha: '2026-12-05', monto: 9000, cuentaCodigo: '5.2.01' },
  // Gastos operativos generales (sin dispositivo asociado)
  { id: 'G25', articuloId: null, imei: null, concepto: 'Campaña Meta Ads Instagram Octubre', fecha: '2026-10-31', monto: 65000, cuentaCodigo: '5.2.02' },
  { id: 'G26', articuloId: null, imei: null, concepto: 'Alquiler Oficina Comercial Octubre', fecha: '2026-10-10', monto: 180000, cuentaCodigo: '5.2.04' },
  { id: 'G27', articuloId: null, imei: null, concepto: 'Campaña Meta Ads Noviembre', fecha: '2026-11-30', monto: 78000, cuentaCodigo: '5.2.02' },
  { id: 'G28', articuloId: null, imei: null, concepto: 'Alquiler Oficina Comercial Noviembre', fecha: '2026-11-10', monto: 180000, cuentaCodigo: '5.2.04' },
  { id: 'G29', articuloId: null, imei: null, concepto: 'Cajas, bolsas y etiquetas seguridad', fecha: '2026-12-05', monto: 32000, cuentaCodigo: '5.2.03' },
  { id: 'G30', articuloId: null, imei: null, concepto: 'Alquiler Oficina Comercial Diciembre', fecha: '2026-12-10', monto: 195000, cuentaCodigo: '5.2.04' }
];

// 6. VENTAS Y COMPROBANTES EMITIDOS (42 comprobantes: Facturas, NC, Recibos, Permutas y Cta Cte)
// Incluye varias operaciones el día de hoy (2026-12-18) para calcular ticket promedio diario
export const ventasIniciales = [
  { id: 'V01', tipoComprobante: 'Factura B', numero: '0001-00000101', fecha: '2026-10-15', clienteId: 'C02', articuloId: 'A01', precioBase: 760000, interes: 0, permuta: { modelo: 'Samsung Galaxy M23 5G', imei: '351900112233008', valorToma: 165000, articuloGeneradoId: 'A08' }, totalComprobante: 760000, totalNetoCobrar: 595000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V02', tipoComprobante: 'Factura B', numero: '0001-00000102', fecha: '2026-10-18', clienteId: 'C03', articuloId: 'A02', precioBase: 765000, interes: 0, permuta: null, totalComprobante: 765000, totalNetoCobrar: 765000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V03', tipoComprobante: 'Factura B', numero: '0001-00000103', fecha: '2026-10-25', clienteId: 'C03', articuloId: 'A03', precioBase: 890000, interes: 0, permuta: { modelo: 'iPhone 11 128GB White', imei: '354899221144012', valorToma: 290000, articuloGeneradoId: 'A12' }, totalComprobante: 890000, totalNetoCobrar: 600000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V04', tipoComprobante: 'Factura A', numero: '0001-00000021', fecha: '2026-11-04', clienteId: 'C04', articuloId: 'A04', precioBase: 1120000, interes: 0, permuta: { modelo: 'iPhone 12 128GB Black', imei: '354899221144015', valorToma: 370000, articuloGeneradoId: 'A15' }, totalComprobante: 1120000, totalNetoCobrar: 750000, medioPago: 'Cheque', cuotas: [], estado: 'Cobrada' },
  { id: 'V05', tipoComprobante: 'Factura B', numero: '0001-00000104', fecha: '2026-11-06', clienteId: 'C05', articuloId: 'A05', precioBase: 820000, interes: 123000, permuta: null, totalComprobante: 943000, totalNetoCobrar: 943000, medioPago: 'Tarjeta Crédito', cuotas: [], estado: 'Cobrada' },
  { id: 'V06', tipoComprobante: 'Factura B', numero: '0001-00000105', fecha: '2026-11-08', clienteId: 'C06', articuloId: 'A06', precioBase: 530000, interes: 0, permuta: null, totalComprobante: 530000, totalNetoCobrar: 530000, medioPago: 'Tarjeta Débito', cuotas: [], estado: 'Cobrada' },
  { id: 'V07', tipoComprobante: 'Factura B', numero: '0001-00000106', fecha: '2026-11-10', clienteId: 'C07', articuloId: 'A07', precioBase: 535000, interes: 0, permuta: null, totalComprobante: 535000, totalNetoCobrar: 535000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V08', tipoComprobante: 'Factura B', numero: '0001-00000107', fecha: '2026-11-12', clienteId: 'C08', articuloId: 'A08', precioBase: 295000, interes: 0, permuta: null, totalComprobante: 295000, totalNetoCobrar: 295000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V09', tipoComprobante: 'Factura B', numero: '0001-00000108', fecha: '2026-11-15', clienteId: 'C09', articuloId: 'A09', precioBase: 385000, interes: 0, permuta: null, totalComprobante: 385000, totalNetoCobrar: 385000, medioPago: 'Cuenta Corriente', entregaInicial: 135000, cuotas: [
    { nro: 1, vencimiento: '2026-11-22', monto: 50000, pagada: true },
    { nro: 2, vencimiento: '2026-11-29', monto: 50000, pagada: true },
    { nro: 3, vencimiento: '2026-12-06', monto: 50000, pagada: true },
    { nro: 4, vencimiento: '2026-12-13', monto: 50000, pagada: false },
    { nro: 5, vencimiento: '2026-12-20', monto: 50000, pagada: false }
  ], estado: 'Saldo Pendiente' },
  { id: 'V10', tipoComprobante: 'Factura B', numero: '0001-00000109', fecha: '2026-11-28', clienteId: 'C10', articuloId: 'A10', precioBase: 340000, interes: 0, permuta: { modelo: 'Motorola Moto G54 5G 256GB', imei: '357711998822022', valorToma: 155000, articuloGeneradoId: 'A22' }, totalComprobante: 340000, totalNetoCobrar: 185000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V11', tipoComprobante: 'Factura B', numero: '0001-00000110', fecha: '2026-11-18', clienteId: 'C11', articuloId: 'A11', precioBase: 395000, interes: 0, permuta: null, totalComprobante: 395000, totalNetoCobrar: 395000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V12', tipoComprobante: 'Factura B', numero: '0001-00000111', fecha: '2026-11-20', clienteId: 'C12', articuloId: 'A12', precioBase: 450000, interes: 0, permuta: null, totalComprobante: 450000, totalNetoCobrar: 450000, medioPago: 'Cuenta Corriente', entregaInicial: 150000, cuotas: [
    { nro: 1, vencimiento: '2026-11-27', monto: 60000, pagada: true },
    { nro: 2, vencimiento: '2026-12-04', monto: 60000, pagada: true },
    { nro: 3, vencimiento: '2026-12-11', monto: 60000, pagada: false },
    { nro: 4, vencimiento: '2026-12-18', monto: 60000, pagada: false },
    { nro: 5, vencimiento: '2026-12-25', monto: 60000, pagada: false }
  ], estado: 'Saldo Pendiente' },
  { id: 'V13', tipoComprobante: 'Factura B', numero: '0001-00000112', fecha: '2026-11-22', clienteId: 'C13', articuloId: 'A13', precioBase: 770000, interes: 115500, permuta: null, totalComprobante: 885500, totalNetoCobrar: 885500, medioPago: 'Tarjeta Crédito', cuotas: [], estado: 'Cobrada' },
  { id: 'V14', tipoComprobante: 'Factura A', numero: '0001-00000022', fecha: '2026-11-24', clienteId: 'C14', articuloId: 'A14', precioBase: 1050000, interes: 0, permuta: null, totalComprobante: 1050000, totalNetoCobrar: 1050000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V15', tipoComprobante: 'Factura B', numero: '0001-00000113', fecha: '2026-11-26', clienteId: 'C15', articuloId: 'A15', precioBase: 560000, interes: 0, permuta: null, totalComprobante: 560000, totalNetoCobrar: 560000, medioPago: 'Cuenta Corriente', entregaInicial: 210000, cuotas: [
    { nro: 1, vencimiento: '2026-12-03', monto: 70000, pagada: true },
    { nro: 2, vencimiento: '2026-12-10', monto: 70000, pagada: true },
    { nro: 3, vencimiento: '2026-12-17', monto: 70000, pagada: false },
    { nro: 4, vencimiento: '2026-12-24', monto: 70000, pagada: false },
    { nro: 5, vencimiento: '2026-12-31', monto: 70000, pagada: false }
  ], estado: 'Saldo Pendiente' },
  { id: 'V16', tipoComprobante: 'Factura B', numero: '0001-00000114', fecha: '2026-11-28', clienteId: 'C16', articuloId: 'A16', precioBase: 420000, interes: 0, permuta: null, totalComprobante: 420000, totalNetoCobrar: 420000, medioPago: 'Tarjeta Débito', cuotas: [], estado: 'Cobrada' },
  { id: 'V17', tipoComprobante: 'Factura B', numero: '0001-00000115', fecha: '2026-11-30', clienteId: 'C17', articuloId: 'A17', precioBase: 495000, interes: 0, permuta: null, totalComprobante: 495000, totalNetoCobrar: 495000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V18', tipoComprobante: 'Factura B', numero: '0001-00000116', fecha: '2026-12-01', clienteId: 'C18', articuloId: 'A18', precioBase: 1150000, interes: 0, permuta: null, totalComprobante: 1150000, totalNetoCobrar: 1150000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V19', tipoComprobante: 'Factura B', numero: '0001-00000117', fecha: '2026-12-02', clienteId: 'C19', articuloId: 'A19', precioBase: 465000, interes: 0, permuta: null, totalComprobante: 465000, totalNetoCobrar: 465000, medioPago: 'Cuenta Corriente', entregaInicial: 165000, cuotas: [
    { nro: 1, vencimiento: '2026-12-09', monto: 60000, pagada: true },
    { nro: 2, vencimiento: '2026-12-16', monto: 60000, pagada: false },
    { nro: 3, vencimiento: '2026-12-23', monto: 60000, pagada: false },
    { nro: 4, vencimiento: '2026-12-30', monto: 60000, pagada: false },
    { nro: 5, vencimiento: '2027-01-06', monto: 60000, pagada: false }
  ], estado: 'Saldo Pendiente' },
  { id: 'V20', tipoComprobante: 'Factura B', numero: '0001-00000118', fecha: '2026-12-03', clienteId: 'C20', articuloId: 'A20', precioBase: 775000, interes: 0, permuta: null, totalComprobante: 775000, totalNetoCobrar: 775000, medioPago: 'Cheque', cuotas: [], estado: 'Cobrada' },
  { id: 'V21', tipoComprobante: 'Factura B', numero: '0001-00000119', fecha: '2026-12-04', clienteId: 'C21', articuloId: 'A21', precioBase: 540000, interes: 81000, permuta: null, totalComprobante: 621000, totalNetoCobrar: 621000, medioPago: 'Tarjeta Crédito', cuotas: [], estado: 'Cobrada' },
  { id: 'V22', tipoComprobante: 'Factura B', numero: '0001-00000120', fecha: '2026-12-05', clienteId: 'C22', articuloId: 'A22', precioBase: 265000, interes: 0, permuta: null, totalComprobante: 265000, totalNetoCobrar: 265000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V23', tipoComprobante: 'Factura B', numero: '0001-00000121', fecha: '2026-12-06', clienteId: 'C23', articuloId: 'A23', precioBase: 1130000, interes: 0, permuta: null, totalComprobante: 1130000, totalNetoCobrar: 1130000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V24', tipoComprobante: 'Factura B', numero: '0001-00000122', fecha: '2026-12-07', clienteId: 'C24', articuloId: 'A24', precioBase: 650000, interes: 0, permuta: null, totalComprobante: 650000, totalNetoCobrar: 650000, medioPago: 'Cuenta Corriente', entregaInicial: 250000, cuotas: [
    { nro: 1, vencimiento: '2026-12-14', monto: 80000, pagada: true },
    { nro: 2, vencimiento: '2026-12-21', monto: 80000, pagada: false },
    { nro: 3, vencimiento: '2026-12-28', monto: 80000, pagada: false },
    { nro: 4, vencimiento: '2027-01-04', monto: 80000, pagada: false },
    { nro: 5, vencimiento: '2027-01-11', monto: 80000, pagada: false }
  ], estado: 'Saldo Pendiente' },
  // Notas de Crédito y Recibos emitidos
  { id: 'V25', tipoComprobante: 'Nota de Crédito B', numero: '0001-00000011', fecha: '2026-12-08', clienteId: 'C07', articuloId: 'A07', comprobanteAsociado: '0001-00000106', precioBase: -35000, interes: 0, permuta: null, totalComprobante: -35000, totalNetoCobrar: -35000, medioPago: 'Bonificación Comercial', cuotas: [], estado: 'Aplicada' },
  { id: 'V26', tipoComprobante: 'Recibo', numero: '0001-00000301', fecha: '2026-12-09', clienteId: 'C09', articuloId: 'A09', comprobanteAsociado: '0001-00000108', precioBase: 50000, interes: 0, permuta: null, totalComprobante: 50000, totalNetoCobrar: 50000, medioPago: 'Transferencia', cuotas: [], estado: 'Emitido' },
  { id: 'V27', tipoComprobante: 'Recibo', numero: '0001-00000302', fecha: '2026-12-10', clienteId: 'C15', articuloId: 'A15', comprobanteAsociado: '0001-00000113', precioBase: 70000, interes: 0, permuta: null, totalComprobante: 70000, totalNetoCobrar: 70000, medioPago: 'Efectivo', cuotas: [], estado: 'Emitido' },
  { id: 'V28', tipoComprobante: 'Factura B', numero: '0001-00000123', fecha: '2026-12-10', clienteId: 'C05', articuloId: null, conceptoLibre: 'Combo Cargador 20W + Funda MagSafe', precioBase: 65000, interes: 0, permuta: null, totalComprobante: 65000, totalNetoCobrar: 65000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V29', tipoComprobante: 'Factura B', numero: '0001-00000124', fecha: '2026-12-11', clienteId: 'C25', articuloId: null, conceptoLibre: 'Auriculares Buds + Templado', precioBase: 85000, interes: 0, permuta: null, totalComprobante: 85000, totalNetoCobrar: 85000, medioPago: 'Tarjeta Débito', cuotas: [], estado: 'Cobrada' },
  { id: 'V30', tipoComprobante: 'Factura B', numero: '0001-00000125', fecha: '2026-12-11', clienteId: 'C26', articuloId: null, conceptoLibre: 'Smartwatch Deportivo + Malla', precioBase: 110000, interes: 0, permuta: null, totalComprobante: 110000, totalNetoCobrar: 110000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V31', tipoComprobante: 'Factura B', numero: '0001-00000126', fecha: '2026-12-12', clienteId: 'C27', articuloId: null, conceptoLibre: 'Parlante Bluetooth Portátil', precioBase: 95000, interes: 0, permuta: null, totalComprobante: 95000, totalNetoCobrar: 95000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V32', tipoComprobante: 'Factura B', numero: '0001-00000127', fecha: '2026-12-12', clienteId: 'C28', articuloId: null, conceptoLibre: 'Cargador Rápido 45W Samsung', precioBase: 48000, interes: 0, permuta: null, totalComprobante: 48000, totalNetoCobrar: 48000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V33', tipoComprobante: 'Nota de Crédito B', numero: '0001-00000012', fecha: '2026-12-13', clienteId: 'C26', articuloId: null, comprobanteAsociado: '0001-00000125', precioBase: -15000, interes: 0, permuta: null, totalComprobante: -15000, totalNetoCobrar: -15000, medioPago: 'Descuento Post-Venta', cuotas: [], estado: 'Aplicada' },
  { id: 'V34', tipoComprobante: 'Factura B', numero: '0001-00000128', fecha: '2026-12-14', clienteId: 'C08', articuloId: null, conceptoLibre: 'Funda Antigolpes + Hidrogel', precioBase: 32000, interes: 0, permuta: null, totalComprobante: 32000, totalNetoCobrar: 32000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V35', tipoComprobante: 'Factura B', numero: '0001-00000129', fecha: '2026-12-15', clienteId: 'C19', articuloId: null, conceptoLibre: 'Actualización equipo (Permuta A34)', precioBase: 495000, interes: 0, permuta: { modelo: 'iPhone 12 64GB Blue', imei: '354899221144034', valorToma: 330000, articuloGeneradoId: 'A34' }, totalComprobante: 495000, totalNetoCobrar: 165000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V36', tipoComprobante: 'Recibo', numero: '0001-00000303', fecha: '2026-12-15', clienteId: 'C24', articuloId: 'A24', comprobanteAsociado: '0001-00000122', precioBase: 80000, interes: 0, permuta: null, totalComprobante: 80000, totalNetoCobrar: 80000, medioPago: 'Transferencia', cuotas: [], estado: 'Emitido' },
  { id: 'V37', tipoComprobante: 'Factura B', numero: '0001-00000130', fecha: '2026-12-16', clienteId: 'C29', articuloId: null, conceptoLibre: 'PowerBank 20000mAh Carga Rápida', precioBase: 74000, interes: 0, permuta: null, totalComprobante: 74000, totalNetoCobrar: 74000, medioPago: 'Tarjeta Débito', cuotas: [], estado: 'Cobrada' },
  { id: 'V38', tipoComprobante: 'Factura B', numero: '0001-00000131', fecha: '2026-12-14', clienteId: 'C02', articuloId: null, conceptoLibre: 'Operación Canje Plan Renove', precioBase: 620000, interes: 0, permuta: { modelo: 'iPhone 12 128GB White', imei: '354899221144037', valorToma: 340000, articuloGeneradoId: 'A37' }, totalComprobante: 620000, totalNetoCobrar: 280000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V39', tipoComprobante: 'Factura B', numero: '0001-00000132', fecha: '2026-12-15', clienteId: 'C36', articuloId: null, conceptoLibre: 'Operación Canje Plan Renove', precioBase: 510000, interes: 0, permuta: { modelo: 'iPhone 11 64GB Black', imei: '354899221144038', valorToma: 240000, articuloGeneradoId: 'A38' }, totalComprobante: 510000, totalNetoCobrar: 270000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  // --- VENTAS DEL DÍA DE HOY (2026-12-18) para KPI "Ticket promedio del día" ---
  { id: 'V40', tipoComprobante: 'Factura B', numero: '0001-00000133', fecha: '2026-12-18', clienteId: 'C40', articuloId: null, conceptoLibre: 'Operación Canje Samsung S22', precioBase: 680000, interes: 0, permuta: { modelo: 'Samsung Galaxy S22 128GB', imei: '351900112233039', valorToma: 310000, articuloGeneradoId: 'A39' }, totalComprobante: 680000, totalNetoCobrar: 370000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' },
  { id: 'V41', tipoComprobante: 'Factura B', numero: '0001-00000134', fecha: '2026-12-18', clienteId: 'C39', articuloId: null, conceptoLibre: 'Operación Canje iPhone 13 Mini', precioBase: 790000, interes: 0, permuta: { modelo: 'iPhone 13 Mini 128GB Red', imei: '354899221144041', valorToma: 410000, articuloGeneradoId: 'A41' }, totalComprobante: 790000, totalNetoCobrar: 380000, medioPago: 'Efectivo', cuotas: [], estado: 'Cobrada' },
  { id: 'V42', tipoComprobante: 'Factura A', numero: '0001-00000023', fecha: '2026-12-18', clienteId: 'C10', articuloId: null, conceptoLibre: 'Lote Accesorios Corporativos', precioBase: 240000, interes: 0, permuta: null, totalComprobante: 240000, totalNetoCobrar: 240000, medioPago: 'Transferencia', cuotas: [], estado: 'Cobrada' }
];

// 7. FACTURAS DE COMPRA A PROVEEDORES (40 comprobantes con neto, alícuota IVA e ítems sin código)
export const comprasIniciales = [
  { id: 'FC01', tipoComprobante: 'Factura A', numero: '0003-00014501', fecha: '2026-10-02', proveedorId: 'P04', items: [
    { codigo: 'CEL-IP13-128', descripcion: 'iPhone 13 128GB Midnight', imei: '354899221144001', cantidad: 1, precioNeto: 421488, alicuotaIva: 21, montoIva: 88512, totalLinea: 510000 },
    { codigo: 'CEL-IP13-128', descripcion: 'iPhone 13 128GB Starlight', imei: '354899221144002', cantidad: 1, precioNeto: 425620, alicuotaIva: 21, montoIva: 89380, totalLinea: 515000 },
    { codigo: '', descripcion: 'Descuento por compra mayorista', imei: '', cantidad: 1, precioNeto: -20661, alicuotaIva: 21, montoIva: -4339, totalLinea: -25000 }
  ], totalNeto: 826447, totalIva: 173553, totalFactura: 1000000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC02', tipoComprobante: 'Factura A', numero: '0002-00008912', fecha: '2026-10-05', proveedorId: 'P14', items: [
    { codigo: 'CEL-IP14-128', descripcion: 'iPhone 14 128GB Purple', imei: '354899221144003', cantidad: 1, precioNeto: 504132, alicuotaIva: 21, montoIva: 105868, totalLinea: 610000 }
  ], totalNeto: 504132, totalIva: 105868, totalFactura: 610000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC03', tipoComprobante: 'Factura A', numero: '0004-00022104', fecha: '2026-10-08', proveedorId: 'P01', items: [
    { codigo: 'CEL-IP15-128', descripcion: 'iPhone 15 128GB Black', imei: '354899221144004', cantidad: 1, precioNeto: 644628, alicuotaIva: 21, montoIva: 135372, totalLinea: 780000 },
    { codigo: '', descripcion: 'Flete aéreo asegurado', imei: '', cantidad: 1, precioNeto: 12397, alicuotaIva: 21, montoIva: 2603, totalLinea: 15000 }
  ], totalNeto: 657025, totalIva: 137975, totalFactura: 795000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC04', tipoComprobante: 'Factura A', numero: '0001-00054120', fecha: '2026-10-10', proveedorId: 'P07', items: [
    { codigo: 'CEL-S23-256', descripcion: 'Samsung Galaxy S23 256GB', imei: '351900112233005', cantidad: 1, precioNeto: 462810, alicuotaIva: 21, montoIva: 97190, totalLinea: 560000 }
  ], totalNeto: 462810, totalIva: 97190, totalFactura: 560000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC05', tipoComprobante: 'Factura A', numero: '0002-00011234', fecha: '2026-10-12', proveedorId: 'P02', items: [
    { codigo: 'CEL-A55-256', descripcion: 'Samsung Galaxy A55 5G 256GB (x2)', imei: '351900112233006', cantidad: 2, precioNeto: 325792, alicuotaIva: 10.5, montoIva: 34208, totalLinea: 720000 }
  ], totalNeto: 651584, totalIva: 68416, totalFactura: 720000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC06', tipoComprobante: 'Factura A', numero: '0005-00009871', fecha: '2026-10-18', proveedorId: 'P08', items: [
    { codigo: 'CEL-ED40-256', descripcion: 'Motorola Edge 40 Neo 256GB', imei: '357711998822009', cantidad: 1, precioNeto: 221719, alicuotaIva: 10.5, montoIva: 23281, totalLinea: 245000 }
  ], totalNeto: 221719, totalIva: 23281, totalFactura: 245000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC07', tipoComprobante: 'Factura A', numero: '0001-00007741', fecha: '2026-10-20', proveedorId: 'P05', items: [
    { codigo: 'CEL-G84-256', descripcion: 'Motorola Moto G84 5G 256GB', imei: '357711998822010', cantidad: 1, precioNeto: 194570, alicuotaIva: 10.5, montoIva: 20430, totalLinea: 215000 }
  ], totalNeto: 194570, totalIva: 20430, totalFactura: 215000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC08', tipoComprobante: 'Factura A', numero: '0003-00004412', fecha: '2026-10-22', proveedorId: 'P09', items: [
    { codigo: 'CEL-RN13-256', descripcion: 'Xiaomi Redmi Note 13 Pro 256GB', imei: '864210987654011', cantidad: 1, precioNeto: 210744, alicuotaIva: 21, montoIva: 44256, totalLinea: 255000 }
  ], totalNeto: 210744, totalIva: 44256, totalFactura: 255000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC09', tipoComprobante: 'Factura A', numero: '0001-00019922', fecha: '2026-10-28', proveedorId: 'P25', items: [
    { codigo: 'CEL-IP13-128', descripcion: 'iPhone 13 128GB Blue', imei: '354899221144013', cantidad: 1, precioNeto: 429752, alicuotaIva: 21, montoIva: 90248, totalLinea: 520000 }
  ], totalNeto: 429752, totalIva: 90248, totalFactura: 520000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC10', tipoComprobante: 'Factura A', numero: '0001-00054890', fecha: '2026-11-01', proveedorId: 'P07', items: [
    { codigo: 'CEL-S24-256', descripcion: 'Samsung Galaxy S24 256GB', imei: '351900112233014', cantidad: 1, precioNeto: 611570, alicuotaIva: 21, montoIva: 128430, totalLinea: 740000 }
  ], totalNeto: 611570, totalIva: 128430, totalFactura: 740000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC11', tipoComprobante: 'Factura A', numero: '0002-00011988', fecha: '2026-11-07', proveedorId: 'P02', items: [
    { codigo: 'CEL-A35-128', descripcion: 'Samsung Galaxy A35 5G 128GB', imei: '351900112233016', cantidad: 1, precioNeto: 253394, alicuotaIva: 10.5, montoIva: 26606, totalLinea: 280000 }
  ], totalNeto: 253394, totalIva: 26606, totalFactura: 280000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC12', tipoComprobante: 'Factura A', numero: '0005-00010234', fecha: '2026-11-10', proveedorId: 'P08', items: [
    { codigo: 'CEL-ED50-256', descripcion: 'Motorola Edge 50 Fusion 256GB', imei: '357711998822017', cantidad: 1, precioNeto: 298643, alicuotaIva: 10.5, montoIva: 31357, totalLinea: 330000 }
  ], totalNeto: 298643, totalIva: 31357, totalFactura: 330000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC13', tipoComprobante: 'Factura A', numero: '0003-00015110', fecha: '2026-11-14', proveedorId: 'P04', items: [
    { codigo: 'CEL-IP14P-256', descripcion: 'iPhone 14 Pro 256GB Deep Purple', imei: '354899221144018', cantidad: 1, precioNeto: 652893, alicuotaIva: 21, montoIva: 137107, totalLinea: 790000 }
  ], totalNeto: 652893, totalIva: 137107, totalFactura: 790000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC14', tipoComprobante: 'Factura A', numero: '0003-00004980', fecha: '2026-11-18', proveedorId: 'P09', items: [
    { codigo: 'CEL-POCO-256', descripcion: 'Xiaomi Poco X6 Pro 5G 256GB', imei: '864210987654019', cantidad: 1, precioNeto: 256198, alicuotaIva: 21, montoIva: 53802, totalLinea: 310000 }
  ], totalNeto: 256198, totalIva: 53802, totalFactura: 310000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC15', tipoComprobante: 'Factura A', numero: '0004-00022990', fecha: '2026-11-21', proveedorId: 'P01', items: [
    { codigo: 'CEL-IP13-128', descripcion: 'iPhone 13 128GB Green', imei: '354899221144020', cantidad: 1, precioNeto: 433884, alicuotaIva: 21, montoIva: 91116, totalLinea: 525000 }
  ], totalNeto: 433884, totalIva: 91116, totalFactura: 525000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC16', tipoComprobante: 'Factura A', numero: '0001-00003344', fecha: '2026-11-25', proveedorId: 'P17', items: [
    { codigo: 'CEL-A55-256', descripcion: 'Samsung Galaxy A55 5G 256GB', imei: '351900112233021', cantidad: 1, precioNeto: 330317, alicuotaIva: 10.5, montoIva: 34683, totalLinea: 365000 }
  ], totalNeto: 330317, totalIva: 34683, totalFactura: 365000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC17', tipoComprobante: 'Factura A', numero: '0003-00015678', fecha: '2026-12-01', proveedorId: 'P04', items: [
    { codigo: 'CEL-IP15-128', descripcion: 'iPhone 15 128GB Blue', imei: '354899221144023', cantidad: 1, precioNeto: 648760, alicuotaIva: 21, montoIva: 136240, totalLinea: 785000 }
  ], totalNeto: 648760, totalIva: 136240, totalFactura: 785000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC18', tipoComprobante: 'Factura A', numero: '0001-00008123', fecha: '2026-12-04', proveedorId: 'P05', items: [
    { codigo: 'CEL-S23FE-128', descripcion: 'Samsung Galaxy S23 FE 128GB', imei: '351900112233024', cantidad: 1, precioNeto: 363636, alicuotaIva: 21, montoIva: 76364, totalLinea: 440000 }
  ], totalNeto: 363636, totalIva: 76364, totalFactura: 440000, saldoPendiente: 0, estado: 'Pagada' },
  // --- FACTURAS PENDIENTES DE PAGO A PROVEEDORES (ideales para probar Órdenes de Pago) ---
  { id: 'FC19', tipoComprobante: 'Factura A', numero: '0002-00009555', fecha: '2026-12-06', proveedorId: 'P14', items: [
    { codigo: 'CEL-IP13-128', descripcion: 'iPhone 13 128GB Pink', imei: '354899221144025', cantidad: 1, precioNeto: 429752, alicuotaIva: 21, montoIva: 90248, totalLinea: 520000 }
  ], totalNeto: 429752, totalIva: 90248, totalFactura: 520000, saldoPendiente: 520000, estado: 'Pendiente' },
  { id: 'FC20', tipoComprobante: 'Factura A', numero: '0004-00023456', fecha: '2026-12-08', proveedorId: 'P01', items: [
    { codigo: 'CEL-IP14-128', descripcion: 'iPhone 14 128GB Midnight', imei: '354899221144026', cantidad: 1, precioNeto: 508264, alicuotaIva: 21, montoIva: 106736, totalLinea: 615000 },
    { codigo: '', descripcion: 'Bonificación cliente frecuente', imei: '', cantidad: 1, precioNeto: -12397, alicuotaIva: 21, montoIva: -2603, totalLinea: -15000 }
  ], totalNeto: 495867, totalIva: 104133, totalFactura: 600000, saldoPendiente: 600000, estado: 'Pendiente' },
  { id: 'FC21', tipoComprobante: 'Factura A', numero: '0003-00016100', fecha: '2026-12-09', proveedorId: 'P04', items: [
    { codigo: 'CEL-IP15P-256', descripcion: 'iPhone 15 Pro 256GB Natural Titanium', imei: '354899221144027', cantidad: 1, precioNeto: 809917, alicuotaIva: 21, montoIva: 170083, totalLinea: 980000 }
  ], totalNeto: 809917, totalIva: 170083, totalFactura: 980000, saldoPendiente: 980000, estado: 'Pendiente' },
  { id: 'FC22', tipoComprobante: 'Factura A', numero: '0001-00055999', fecha: '2026-12-10', proveedorId: 'P07', items: [
    { codigo: 'CEL-S24U-256', descripcion: 'Samsung Galaxy S24 Ultra 256GB', imei: '351900112233028', cantidad: 1, precioNeto: 842975, alicuotaIva: 21, montoIva: 177025, totalLinea: 1020000 }
  ], totalNeto: 842975, totalIva: 177025, totalFactura: 1020000, saldoPendiente: 520000, estado: 'Parcial' },
  { id: 'FC23', tipoComprobante: 'Factura A', numero: '0002-00012500', fecha: '2026-12-11', proveedorId: 'P02', items: [
    { codigo: 'CEL-A55-256', descripcion: 'Samsung Galaxy A55 5G 256GB Iceblue', imei: '351900112233029', cantidad: 1, precioNeto: 330317, alicuotaIva: 10.5, montoIva: 34683, totalLinea: 365000 }
  ], totalNeto: 330317, totalIva: 34683, totalFactura: 365000, saldoPendiente: 365000, estado: 'Pendiente' },
  { id: 'FC24', tipoComprobante: 'Factura A', numero: '0005-00011100', fecha: '2026-12-12', proveedorId: 'P08', items: [
    { codigo: 'CEL-ED40-256', descripcion: 'Motorola Edge 40 Neo Black', imei: '357711998822031', cantidad: 1, precioNeto: 221719, alicuotaIva: 10.5, montoIva: 23281, totalLinea: 245000 }
  ], totalNeto: 221719, totalIva: 23281, totalFactura: 245000, saldoPendiente: 245000, estado: 'Pendiente' },
  { id: 'FC25', tipoComprobante: 'Factura A', numero: '0001-00008899', fecha: '2026-12-13', proveedorId: 'P05', items: [
    { codigo: 'CEL-G84-256', descripcion: 'Motorola Moto G84 5G Viva Magenta', imei: '357711998822032', cantidad: 1, precioNeto: 194570, alicuotaIva: 10.5, montoIva: 20430, totalLinea: 215000 }
  ], totalNeto: 194570, totalIva: 20430, totalFactura: 215000, saldoPendiente: 215000, estado: 'Pendiente' },
  { id: 'FC26', tipoComprobante: 'Factura A', numero: '0003-00005566', fecha: '2026-12-14', proveedorId: 'P09', items: [
    { codigo: 'CEL-RN13-256', descripcion: 'Xiaomi Redmi Note 13 Pro+ 512GB', imei: '864210987654033', cantidad: 1, precioNeto: 280992, alicuotaIva: 21, montoIva: 59008, totalLinea: 340000 }
  ], totalNeto: 280992, totalIva: 59008, totalFactura: 340000, saldoPendiente: 340000, estado: 'Pendiente' },
  { id: 'FC27', tipoComprobante: 'Factura A', numero: '0001-00002211', fecha: '2026-12-16', proveedorId: 'P37', items: [
    { codigo: 'CEL-IP13-128', descripcion: 'iPhone 13 128GB Midnight', imei: '354899221144035', cantidad: 1, precioNeto: 433884, alicuotaIva: 21, montoIva: 91116, totalLinea: 525000 }
  ], totalNeto: 433884, totalIva: 91116, totalFactura: 525000, saldoPendiente: 525000, estado: 'Pendiente' },
  { id: 'FC28', tipoComprobante: 'Factura A', numero: '0001-00003988', fecha: '2026-12-17', proveedorId: 'P17', items: [
    { codigo: 'CEL-A35-128', descripcion: 'Samsung Galaxy A35 5G Lilac', imei: '351900112233036', cantidad: 1, precioNeto: 257919, alicuotaIva: 10.5, montoIva: 27081, totalLinea: 285000 }
  ], totalNeto: 257919, totalIva: 27081, totalFactura: 285000, saldoPendiente: 285000, estado: 'Pendiente' },
  // Compras de repuestos, accesorios y servicios (FC29 a FC40)
  { id: 'FC29', tipoComprobante: 'Factura A', numero: '0001-00004120', fecha: '2026-10-15', proveedorId: 'P03', items: [
    { codigo: 'REP-BAT-IP13', descripcion: 'Lote 5 Baterías iPhone 13', imei: '', cantidad: 5, precioNeto: 24793, alicuotaIva: 21, montoIva: 26033, totalLinea: 150000 }
  ], totalNeto: 123967, totalIva: 26033, totalFactura: 150000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC30', tipoComprobante: 'Factura A', numero: '0001-00004288', fecha: '2026-11-05', proveedorId: 'P03', items: [
    { codigo: 'REP-MOD-IP12', descripcion: 'Módulos OLED iPhone 12 (x3)', imei: '', cantidad: 3, precioNeto: 57851, alicuotaIva: 21, montoIva: 36446, totalLinea: 210000 }
  ], totalNeto: 173554, totalIva: 36446, totalFactura: 210000, saldoPendiente: 110000, estado: 'Parcial' },
  { id: 'FC31', tipoComprobante: 'Factura C', numero: '0001-00000890', fecha: '2026-11-12', proveedorId: 'P06', items: [
    { codigo: 'REP-PIN-SAM', descripcion: 'Placas de carga Samsung Serie A', imei: '', cantidad: 10, precioNeto: 8500, alicuotaIva: 0, montoIva: 0, totalLinea: 85000 }
  ], totalNeto: 85000, totalIva: 0, totalFactura: 85000, saldoPendiente: 85000, estado: 'Pendiente' },
  { id: 'FC32', tipoComprobante: 'Factura A', numero: '0001-00009911', fecha: '2026-11-19', proveedorId: 'P12', items: [
    { codigo: 'ACC-TEMP-9D', descripcion: 'Pack 50 Vidrios Templados 9D', imei: '', cantidad: 50, precioNeto: 1488, alicuotaIva: 21, montoIva: 15620, totalLinea: 90000 }
  ], totalNeto: 74380, totalIva: 15620, totalFactura: 90000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC33', tipoComprobante: 'Factura A', numero: '0001-00007712', fecha: '2026-11-26', proveedorId: 'P23', items: [
    { codigo: 'ACC-CARG-20W', descripcion: 'Cargadores 20W Tipo C (x15)', imei: '', cantidad: 15, precioNeto: 9917, alicuotaIva: 21, montoIva: 31240, totalLinea: 180000 }
  ], totalNeto: 148760, totalIva: 31240, totalFactura: 180000, saldoPendiente: 180000, estado: 'Pendiente' },
  { id: 'FC34', tipoComprobante: 'Factura A', numero: '0001-00006633', fecha: '2026-12-02', proveedorId: 'P18', items: [
    { codigo: 'REP-MOD-S22', descripcion: 'Display Samsung S22 Original', imei: '', cantidad: 1, precioNeto: 132231, alicuotaIva: 21, montoIva: 27769, totalLinea: 160000 }
  ], totalNeto: 132231, totalIva: 27769, totalFactura: 160000, saldoPendiente: 160000, estado: 'Pendiente' },
  { id: 'FC35', tipoComprobante: 'Factura A', numero: '0001-00005144', fecha: '2026-12-05', proveedorId: 'P33', items: [
    { codigo: 'ACC-FUN-SIL', descripcion: 'Fundas Silicona Soft Touch (x40)', imei: '', cantidad: 40, precioNeto: 2479, alicuotaIva: 21, montoIva: 20826, totalLinea: 120000 }
  ], totalNeto: 99174, totalIva: 20826, totalFactura: 120000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC36', tipoComprobante: 'Factura C', numero: '0001-00000412', fecha: '2026-12-09', proveedorId: 'P28', items: [
    { codigo: 'INS-ESTAÑO', descripcion: 'Insumos microsoldadura y flux', imei: '', cantidad: 1, precioNeto: 48000, alicuotaIva: 0, montoIva: 0, totalLinea: 48000 }
  ], totalNeto: 48000, totalIva: 0, totalFactura: 48000, saldoPendiente: 0, estado: 'Pagada' },
  { id: 'FC37', tipoComprobante: 'Factura A', numero: '0001-00003388', fecha: '2026-12-12', proveedorId: 'P20', items: [
    { codigo: 'ACC-BUDS', descripcion: 'Auriculares Inalámbricos Pro (x10)', imei: '', cantidad: 10, precioNeto: 19835, alicuotaIva: 21, montoIva: 41653, totalLinea: 240000 }
  ], totalNeto: 198347, totalIva: 41653, totalFactura: 240000, saldoPendiente: 240000, estado: 'Pendiente' },
  { id: 'FC38', tipoComprobante: 'Factura A', numero: '0001-00001955', fecha: '2026-12-15', proveedorId: 'P40', items: [
    { codigo: 'EMB-CAJA', descripcion: 'Cajas presentación E-PRIMO (x100)', imei: '', cantidad: 100, precioNeto: 661, alicuotaIva: 21, montoIva: 13884, totalLinea: 80000 }
  ], totalNeto: 66116, totalIva: 13884, totalFactura: 80000, saldoPendiente: 80000, estado: 'Pendiente' },
  { id: 'FC39', tipoComprobante: 'Factura C', numero: '0001-00000112', fecha: '2026-12-17', proveedorId: 'P38', items: [
    { codigo: 'CEL-G72-128', descripcion: 'Motorola Moto G72 128GB Usado', imei: '357711998822040', cantidad: 1, precioNeto: 130000, alicuotaIva: 0, montoIva: 0, totalLinea: 130000 }
  ], totalNeto: 130000, totalIva: 0, totalFactura: 130000, saldoPendiente: 130000, estado: 'Pendiente' },
  { id: 'FC40', tipoComprobante: 'Factura C', numero: '0001-00000089', fecha: '2026-12-18', proveedorId: 'P39', items: [
    { codigo: 'CEL-RN12-128', descripcion: 'Xiaomi Redmi Note 12 128GB Usado', imei: '864210987654042', cantidad: 1, precioNeto: 145000, alicuotaIva: 0, montoIva: 0, totalLinea: 145000 }
  ], totalNeto: 145000, totalIva: 0, totalFactura: 145000, saldoPendiente: 145000, estado: 'Pendiente' }
];

// 8. ÓRDENES DE PAGO A PROVEEDORES (25 órdenes: cancelaciones y anticipos)
export const ordenesPagoIniciales = [
  { id: 'OP01', numero: 'OP-0001-0001', fecha: '2026-10-03', proveedorId: 'P04', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC01'], medioPago: 'Transferencia', montoTotal: 1000000, observacion: 'Pago lote iPhone 13' },
  { id: 'OP02', numero: 'OP-0001-0002', fecha: '2026-10-06', proveedorId: 'P14', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC02'], medioPago: 'Transferencia', montoTotal: 610000, observacion: 'Cancelación FC02' },
  { id: 'OP03', numero: 'OP-0001-0003', fecha: '2026-10-09', proveedorId: 'P01', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC03'], medioPago: 'Transferencia', montoTotal: 795000, observacion: 'Pago total más flete' },
  { id: 'OP04', numero: 'OP-0001-0004', fecha: '2026-10-11', proveedorId: 'P07', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC04'], medioPago: 'Cheque', montoTotal: 560000, observacion: 'Cheque 30 días' },
  { id: 'OP05', numero: 'OP-0001-0005', fecha: '2026-10-14', proveedorId: 'P02', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC05'], medioPago: 'Efectivo', montoTotal: 720000, observacion: 'Pago en mostrador' },
  { id: 'OP06', numero: 'OP-0001-0006', fecha: '2026-10-16', proveedorId: 'P03', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC29'], medioPago: 'Transferencia', montoTotal: 150000, observacion: 'Repuestos baterías' },
  { id: 'OP07', numero: 'OP-0001-0007', fecha: '2026-10-19', proveedorId: 'P08', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC06'], medioPago: 'Transferencia', montoTotal: 245000, observacion: 'Cancelación FC06' },
  { id: 'OP08', numero: 'OP-0001-0008', fecha: '2026-10-21', proveedorId: 'P05', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC07'], medioPago: 'Transferencia', montoTotal: 215000, observacion: 'Cancelación FC07' },
  { id: 'OP09', numero: 'OP-0001-0009', fecha: '2026-10-24', proveedorId: 'P09', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC08'], medioPago: 'Transferencia', montoTotal: 255000, observacion: 'Cancelación FC08' },
  { id: 'OP10', numero: 'OP-0001-0010', fecha: '2026-10-30', proveedorId: 'P25', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC09'], medioPago: 'Transferencia', montoTotal: 520000, observacion: 'Cancelación FC09' },
  { id: 'OP11', numero: 'OP-0001-0011', fecha: '2026-11-02', proveedorId: 'P07', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC10'], medioPago: 'Transferencia', montoTotal: 740000, observacion: 'Cancelación FC10' },
  { id: 'OP12', numero: 'OP-0001-0012', fecha: '2026-11-06', proveedorId: 'P03', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC30'], medioPago: 'Efectivo', montoTotal: 100000, observacion: 'Entrega parcial FC30' },
  { id: 'OP13', numero: 'OP-0001-0013', fecha: '2026-11-08', proveedorId: 'P02', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC11'], medioPago: 'Transferencia', montoTotal: 280000, observacion: 'Cancelación FC11' },
  { id: 'OP14', numero: 'OP-0001-0014', fecha: '2026-11-12', proveedorId: 'P08', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC12'], medioPago: 'Transferencia', montoTotal: 330000, observacion: 'Cancelación FC12' },
  { id: 'OP15', numero: 'OP-0001-0015', fecha: '2026-11-15', proveedorId: 'P04', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC13'], medioPago: 'Transferencia', montoTotal: 790000, observacion: 'Cancelación FC13' },
  { id: 'OP16', numero: 'OP-0001-0016', fecha: '2026-11-20', proveedorId: 'P09', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC14'], medioPago: 'Transferencia', montoTotal: 310000, observacion: 'Cancelación FC14' },
  { id: 'OP17', numero: 'OP-0001-0017', fecha: '2026-11-22', proveedorId: 'P01', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC15'], medioPago: 'Transferencia', montoTotal: 525000, observacion: 'Cancelación FC15' },
  { id: 'OP18', numero: 'OP-0001-0018', fecha: '2026-11-26', proveedorId: 'P17', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC16'], medioPago: 'Efectivo', montoTotal: 365000, observacion: 'Cancelación FC16' },
  { id: 'OP19', numero: 'OP-0001-0019', fecha: '2026-12-02', proveedorId: 'P04', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC17'], medioPago: 'Transferencia', montoTotal: 785000, observacion: 'Cancelación FC17' },
  { id: 'OP20', numero: 'OP-0001-0020', fecha: '2026-12-05', proveedorId: 'P05', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC18'], medioPago: 'Transferencia', montoTotal: 440000, observacion: 'Cancelación FC18' },
  { id: 'OP21', numero: 'OP-0001-0021', fecha: '2026-12-11', proveedorId: 'P07', tipo: 'Cancelación Facturas', facturasCanceladas: ['FC22'], medioPago: 'Transferencia', montoTotal: 500000, observacion: 'Entrega parcial S24 Ultra' },
  // --- ÓRDENES DE PAGO SOBRE ANTICIPO (saldo a favor adelantado al proveedor) ---
  { id: 'OP22', numero: 'OP-0001-0022', fecha: '2026-12-12', proveedorId: 'P04', tipo: 'Anticipo a Proveedor', facturasCanceladas: [], medioPago: 'Transferencia', montoTotal: 600000, observacion: 'Anticipo reserva lote iPhone Diciembre' },
  { id: 'OP23', numero: 'OP-0001-0023', fecha: '2026-12-13', proveedorId: 'P01', tipo: 'Anticipo a Proveedor', facturasCanceladas: [], medioPago: 'Transferencia', montoTotal: 350000, observacion: 'Adelanto compra importación' },
  { id: 'OP24', numero: 'OP-0001-0024', fecha: '2026-12-14', proveedorId: 'P14', tipo: 'Anticipo a Proveedor', facturasCanceladas: [], medioPago: 'Transferencia', montoTotal: 500000, observacion: 'Saldo a favor adelantado' },
  { id: 'OP25', numero: 'OP-0001-0025', fecha: '2026-12-15', proveedorId: 'P07', tipo: 'Anticipo a Proveedor', facturasCanceladas: [], medioPago: 'Cheque', montoTotal: 420000, observacion: 'Anticipo línea Galaxy 2027' }
];