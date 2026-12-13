// "mibot crm ...": el recorrido del CRM (skill pancake-crm del plugin).
'use strict';
const fs = require('fs');
const { CRM, pedir, opciones, dormir, SESION_CRM, BASE, ESCRIBIBLES } = require('./_crm.cjs');

const ARCHIVO_LLAVE_CRM = '.crm-llave';
const TIPOS = { texto: 5, parrafo: 6, numero: 4, dinero: 3, telefono: 2, correo: 11, fecha: 7, url: 12, opcion: 9, opciones: 10 };
const NOMBRE_TIPO = { 1: 'vinculo', 2: 'telefono', 3: 'dinero', 4: 'numero', 5: 'texto', 6: 'parrafo', 7: 'fecha', 8: 'cliente',
  9: 'opcion', 10: 'opciones', 11: 'correo', 12: 'url', 14: 'direccion', 15: 'etiqueta', 17: 'varios', 18: 'archivo',
  22: 'fuente', 23: 'estado', 25: 'usuario' };
// Campos que el CRM no deja escribir (dan error 500 o los maneja el sistema).
const NO_SE_ESCRIBEN = ['id', 'page_id', 'pancake_customer', 'created_by', 'modified_by', 'owner', 'status', 'inserted_at', 'updated_at'];
// Tipos que no se cargan desde un archivo en este recorrido.
const TIPOS_FUERA = [1, 8, 14, 15, 17, 18, 22, 23, 25];
const ALIAS = { nombre: 'name', nombre_completo: 'name', telefono: 'phone_number', celular: 'phone_number',
  whatsapp: 'phone_number', movil: 'phone_number', correo: 'email', correo_electronico: 'email', e_mail: 'email' };

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const opcion = (argv, n) => { const i = argv.indexOf(n); return i === -1 ? undefined : argv[i + 1]; };
const sueltos = (argv) => argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--archivo', '--tipo', '--opciones', '--nombre'].includes(argv[i - 1])));
const digitos = (s) => String(s || '').replace(/\D/g, '');
const claveTel = (s) => { const d = digitos(s); return d.length >= 7 ? d.slice(-10) : ''; };
const sello = () => new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);

// ---------------------------------------------------------------- archivos CSV
function leerCsv(ruta) {
  let t = fs.readFileSync(ruta, 'utf8').replace(/^﻿/, '');
  const primera = t.split(/\r?\n/)[0];
  const cuenta = (c) => primera.split(c).length;
  const sep = [';', ',', '\t'].sort((a, b) => cuenta(b) - cuenta(a))[0];
  const filas = []; let fila = []; let campo = ''; let comillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') comillas = false; else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      fila.push(campo); campo = ''; if (fila.some((x) => x.trim())) filas.push(fila); fila = [];
    } else campo += c;
  }
  fila.push(campo); if (fila.some((x) => x.trim())) filas.push(fila);
  const [cab, ...resto] = filas;
  return { cabecera: (cab || []).map((x) => x.trim()), filas: resto, sep };
}

function escribirCsv(ruta, cabecera, filas) {
  const q = (v) => { const s = v == null ? '' : String(v); return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const lineas = [cabecera, ...filas].map((f) => f.map(q).join(';'));
  // Con BOM y punto y coma lo abre bien Excel en espanol; Google Sheets tambien lo importa.
  fs.writeFileSync(ruta, '﻿' + lineas.join('\r\n') + '\r\n');
}

function ignorar(...entradas) {
  let lineas = [];
  if (fs.existsSync('.gitignore')) lineas = fs.readFileSync('.gitignore', 'utf8').split(/\r?\n/);
  for (const e of entradas) if (!lineas.includes(e)) lineas.push(e);
  fs.writeFileSync('.gitignore', lineas.filter((l, i, a) => l || i === a.length - 1).join('\n') + '\n');
}

// ---------------------------------------------------------------- sesion
async function sesion(argv) {
  const archivo = opcion(argv, '--archivo');
  if (!archivo) { console.log(`Uso: mibot crm sesion --archivo ${ARCHIVO_LLAVE_CRM} [espacio]`); return 1; }
  if (!fs.existsSync(archivo)) { console.log(`No encuentro ${archivo}. Repetir el paso 2 de references/01-conectar.md (skill pancake-crm).`); return 1; }
  const llave = fs.readFileSync(archivo, 'utf8').trim().replace(/^[“”"']+|[“”"']+$/g, '').trim();
  try { fs.unlinkSync(archivo); } catch (e) { /* se avisa abajo si quedo */ }
  if (!/^[0-9a-f]{32}$/i.test(llave)) {
    console.log('Esa clave no tiene la forma de una clave del CRM (32 letras y numeros, de la a a la f).');
    console.log('Se copio incompleta o se copio otra cosa. Repetir el paso 2 de references/01-conectar.md (skill pancake-crm).');
    return 1;
  }
  let espacio = sueltos(argv)[0];
  if (!espacio) {
    try {
      const j = await pedir(`${BASE}/workspaces?${new URLSearchParams({ api_key: llave })}`);
      const lista = (Array.isArray(j.data) ? j.data : (j.data && j.data.workspaces) || j.workspaces || [])
        .map((w) => ({ id: String(w.id || w.workspace_id || ''), nombre: w.name || '' })).filter((w) => w.id);
      if (lista.length === 1) espacio = lista[0].id;
      else if (lista.length > 1) {
        console.log('La clave ve varios espacios de CRM. Repite el comando con el que vas a usar al final:');
        for (const w of lista) console.log(`  ${w.id}  ${w.nombre}`);
        fs.writeFileSync(archivo, llave);
        return 1;
      }
    } catch (e) { console.log(`>>> ${e.message}`); return 1; }
  }
  if (!espacio) {
    console.log('No pude saber el espacio del CRM. Es el numero que sale en la direccion: crm.pancake.vn/workspace/<numero>/...');
    console.log(`Repite: mibot crm sesion --archivo ${ARCHIVO_LLAVE_CRM} <numero>   (vuelve a pegar la clave en el archivo)`);
    return 1;
  }
  fs.writeFileSync(SESION_CRM, JSON.stringify({ api_key: llave, workspace: espacio }));
  try { fs.chmodSync(SESION_CRM, 0o600); } catch (e) { /* Windows */ }
  ignorar(SESION_CRM, ARCHIVO_LLAVE_CRM, 'respaldos/', '*.csv');
  const crm = new CRM();
  const tablas = await crm.tablas();
  console.log(`CRM conectado: espacio ${espacio}, ${tablas.length} tablas. Clave guardada en ${SESION_CRM} (solo la lee tu usuario).`);
  if (fs.existsSync(archivo)) console.log(`>>> No pude borrar ${archivo}: borralo a mano, tiene la clave.`);
  return 0;
}

// ---------------------------------------------------------------- revisar
async function revisar() {
  const crm = new CRM();
  const tablas = await crm.tablas();
  console.log('Tabla (nombre para mibot)        registros  campos  se carga por mibot');
  for (const t of tablas) {
    const n = await crm.contar(t.name).catch(() => null);
    const campos = (await crm.campos(t.name, t)).length;
    const etiqueta = t.label || t.display_name || '';
    console.log(`${(t.name + (etiqueta ? ` (${etiqueta})` : '')).padEnd(33)} ${String(n == null ? '?' : n).padStart(9)}  ${String(campos).padStart(6)}  ${ESCRIBIBLES.includes(t.name) ? 'si' : 'no (solo se lee)'}`);
  }
  console.log('\nPara ver los campos de una tabla y cuanto se usan: mibot crm campos <tabla>');
  return 0;
}

async function campos(argv) {
  const tabla = sueltos(argv)[0];
  if (!tabla) { console.log('Uso: mibot crm campos <tabla>   (lead, contact, account...)'); return 1; }
  const crm = new CRM();
  const lista = await crm.campos(tabla);
  const regs = await crm.registros(tabla, { tope: 1000 }).catch(() => []);
  console.log(`${tabla}: ${lista.length} campos${regs.length ? `, llenado medido en ${regs.length} registros` : ''}\n`);
  console.log('nombre para el archivo           etiqueta en pantalla            tipo       con dato');
  for (const { campo: f } of lista) {
    const llenos = regs.filter((r) => { const v = r[f.name]; return v != null && v !== '' && !(Array.isArray(v) && !v.length); }).length;
    const pct = regs.length ? `${Math.round((100 * llenos) / regs.length)} %` : '-';
    let linea = `${f.name.padEnd(32)} ${String(f.label || '').slice(0, 30).padEnd(31)} ${(NOMBRE_TIPO[f.type] || f.type).toString().padEnd(10)} ${pct.padStart(6)}`;
    if (f.select_options && f.select_options.length) linea += `   opciones: ${f.select_options.map((o) => o.value).join(' | ').slice(0, 120)}`;
    console.log(linea);
  }
  return 0;
}

// ---------------------------------------------------------------- crear campo
async function crearCampo(argv) {
  const [tabla, etiqueta] = sueltos(argv);
  const tipoTxt = opcion(argv, '--tipo') || 'texto';
  const tipo = TIPOS[norm(tipoTxt)];
  if (!tabla || !etiqueta || !tipo) {
    console.log('Uso: mibot crm crear-campo <tabla> "<Etiqueta>" --tipo texto|parrafo|numero|dinero|telefono|correo|fecha|url|opcion|opciones [--opciones "A,B,C"] [--nombre nombre_tecnico]');
    return 1;
  }
  if (!ESCRIBIBLES.includes(tabla)) { console.log(`En este recorrido los campos se crean en ${ESCRIBIBLES.join(', ')}.`); return 1; }
  const nombre = norm(opcion(argv, '--nombre') || etiqueta).replace(/^(\d)/, 'c_$1');
  if (!nombre) { console.log('La etiqueta no deja sacar un nombre tecnico. Pasa --nombre con letras.'); return 1; }
  if (NO_SE_ESCRIBEN.includes(nombre)) {
    console.log(`"${nombre}" choca con un campo del sistema. Usa otro nombre (por ejemplo --nombre estado_cliente).`);
    return 1;
  }
  const spec = { name: nombre, label: etiqueta, type: tipo };
  if (tipo === 9 || tipo === 10) {
    const ops = (opcion(argv, '--opciones') || '').split(',').map((x) => x.trim()).filter(Boolean);
    if (!ops.length) { console.log('Un campo de opciones necesita --opciones "A,B,C".'); return 1; }
    spec.select_options = opciones(ops);
  }
  const crm = new CRM();
  const igual = (await crm.campos(tabla)).find(({ campo: f }) => norm(f.label) === norm(etiqueta) && f.name !== nombre);
  if (igual) {
    console.log(`Ya hay un campo que se llama "${igual.campo.label}" en ${tabla} (nombre ${igual.campo.name}). Usa ese o elige otra etiqueta.`);
    return 1;
  }
  const r = await crm.crearCampos(tabla, [spec]);
  if (r.yaEstaban.length) { console.log(`Ya existia un campo con el nombre "${nombre}" en ${tabla}. No se creo otro.`); return 0; }
  if (r.creados.length) { console.log(`Campo "${etiqueta}" creado en ${tabla} (nombre para el archivo: ${nombre}, tipo ${NOMBRE_TIPO[tipo]}). Comprobado releyendo la tabla.`); return 0; }
  console.log(`>>> El CRM dijo que si pero el campo "${nombre}" NO aparece al releer la tabla. No se creo.`);
  return 1;
}

// ---------------------------------------------------------------- cargar
function emparejar(cabecera, lista) {
  const porClave = new Map();
  for (const { campo: f } of lista) {
    porClave.set(norm(f.name), f);
    if (f.label) porClave.set(norm(f.label), f);
  }
  return cabecera.map((c) => {
    const k = norm(c);
    return porClave.get(k) || (ALIAS[k] && porClave.get(ALIAS[k])) || null;
  });
}

function convertir(f, crudo) {
  const v = String(crudo == null ? '' : crudo).trim();
  if (!v) return { vacio: true };
  if (f.type === 9 || f.type === 10) {
    const partes = f.type === 10 ? v.split(/[,;|]/).map((x) => x.trim()).filter(Boolean) : [v];
    const ids = [];
    for (const p of partes) {
      const o = (f.select_options || []).find((x) => norm(x.value) === norm(p) || norm(x.id) === norm(p));
      if (!o) return { error: `"${p}" no es una opcion de ${f.label || f.name}` };
      ids.push(o.id);
    }
    // En un campo de opciones va el ID de la opcion: con el texto suelto el CRM lo descarta sin avisar.
    return { valor: f.type === 10 ? ids : ids[0] };
  }
  if (f.type === 7) {
    let m = v.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
    if (m) return { valor: `${m[1]}-${m[2]}-${m[3]}T${m[4] || '00'}:${m[5] || '00'}:00` };
    m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return { valor: `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}T00:00:00` };
    return { error: `fecha "${v}" no se entiende (usa 2026-12-31 o 31/12/2026)` };
  }
  if (f.type === 3 || f.type === 4) {
    const s = v.replace(/\s/g, '');
    if (/^-?\d+([.,]\d+)?$/.test(s)) return { valor: Number(s.replace(',', '.')) };
    return { error: `"${v}" no es un numero (sin puntos de miles)` };
  }
  return { valor: v };
}

async function cargar(argv) {
  const [tabla, ruta] = sueltos(argv);
  if (!tabla || !ruta) { console.log('Uso: mibot crm cargar <tabla> <archivo.csv> [--piloto | --enviar]'); return 1; }
  if (!ESCRIBIBLES.includes(tabla)) { console.log(`El CRM solo deja cargar registros en ${ESCRIBIBLES.join(', ')}.`); return 1; }
  if (!fs.existsSync(ruta)) { console.log(`No encuentro ${ruta}.`); return 1; }
  const crm = new CRM();
  const lista = await crm.campos(tabla);
  const { cabecera, filas } = leerCsv(ruta);
  const mapa = emparejar(cabecera, lista);

  console.log(`Archivo: ${filas.length} filas, ${cabecera.length} columnas.\n`);
  console.log('Columna del archivo -> campo del CRM');
  const usar = [];
  cabecera.forEach((c, i) => {
    const f = mapa[i];
    let nota;
    if (!f) nota = 'SIN CAMPO: no se carga (crea el campo o cambia el titulo de la columna)';
    else if (NO_SE_ESCRIBEN.includes(f.name)) nota = 'campo del sistema: no se carga';
    else if (TIPOS_FUERA.includes(f.type)) nota = `tipo ${NOMBRE_TIPO[f.type] || f.type}: no se carga desde un archivo`;
    else { nota = `${f.name} (${NOMBRE_TIPO[f.type] || f.type})`; usar.push(i); }
    console.log(`  ${c.padEnd(28)} -> ${nota}`);
  });
  if (!usar.some((i) => mapa[i].name === 'name')) console.log('\n>>> Ninguna columna va al nombre (name). Cada registro deberia llevar nombre.');

  // Lo que ya esta en el CRM, para no duplicar (el CRM crea uno nuevo aunque el telefono ya exista).
  const existentes = await crm.registros(tabla);
  const vistos = new Set();
  const marcar = (reg) => {
    for (const [k, v] of Object.entries(reg)) {
      const f = lista.find((x) => x.campo.name === k);
      if (!f || v == null) continue;
      if (f.campo.type === 2 || k === 'phone_number') { const t = claveTel(v); if (t) vistos.add('t' + t); }
      if (f.campo.type === 11 || k === 'email') { const e = String(v).trim().toLowerCase(); if (e) vistos.add('e' + e); }
    }
  };
  existentes.forEach(marcar);

  const listos = []; const errores = []; let repetidos = 0; let vacias = 0; let sinMas = 0;
  filas.forEach((fila, n) => {
    const datos = {}; const errs = [];
    for (const i of usar) {
      const r = convertir(mapa[i], fila[i]);
      if (r.error) errs.push(r.error); else if (!r.vacio) datos[mapa[i].name] = r.valor;
    }
    if (!Object.keys(datos).length) { vacias++; return; }
    if (errs.length) { errores.push(`fila ${n + 2}: ${errs.join('; ')}`); return; }
    const claves = [];
    for (const [k, v] of Object.entries(datos)) {
      const f = lista.find((x) => x.campo.name === k).campo;
      if (f.type === 2 || k === 'phone_number') { const t = claveTel(v); if (t) claves.push('t' + t); if (!String(v).startsWith('+')) sinMas++; }
      if (f.type === 11 || k === 'email') claves.push('e' + String(v).trim().toLowerCase());
    }
    if (claves.some((k) => vistos.has(k))) { repetidos++; return; }
    claves.forEach((k) => vistos.add(k));
    listos.push({ fila: n + 2, datos });
  });

  console.log(`\nEn el CRM ya hay ${existentes.length} registros en ${tabla}.`);
  console.log(`Listos para cargar: ${listos.length}`);
  if (repetidos) console.log(`No se cargan por estar ya (mismo telefono o correo, en el CRM o repetidos en el archivo): ${repetidos}`);
  if (vacias) console.log(`Filas sin datos que cargar: ${vacias}`);
  if (sinMas) console.log(`Telefonos sin el + y el codigo del pais: ${sinMas} (WhatsApp los necesita con codigo; conviene corregirlos en el archivo)`);
  if (errores.length) {
    console.log(`Filas con errores (no se cargan): ${errores.length}`);
    for (const e of errores.slice(0, 10)) console.log(`  ${e}`);
    if (errores.length > 10) console.log(`  ... y ${errores.length - 10} mas`);
  }
  if (listos.length) {
    console.log('\nAsi entrarian las dos primeras:');
    for (const l of listos.slice(0, 2)) console.log(`  fila ${l.fila}: ${JSON.stringify(l.datos)}`);
  }

  const piloto = argv.includes('--piloto');
  if (!piloto && !argv.includes('--enviar')) {
    console.log('\nEsto fue un ensayo: no se cargo nada. Siguiente paso: mibot crm cargar ' + `${tabla} ${ruta} --piloto  (carga solo 3 y los comprueba)`);
    return 0;
  }
  const tanda = piloto ? listos.slice(0, 3) : listos;
  if (!tanda.length) { console.log('\nNo hay nada que cargar.'); return 0; }
  const antes = await crm.contar(tabla);
  const hechos = []; const fallos = [];
  for (const [i, l] of tanda.entries()) {
    try {
      const r = await crm.guardar(tabla, l.datos);
      const d = r.data || r.record || r;
      hechos.push({ fila: l.fila, id: (d && d.id) || null });
    } catch (e) { fallos.push(`fila ${l.fila}: ${e.message}`); }
    if ((i + 1) % 20 === 0) console.log(`  ${i + 1}/${tanda.length}`);
    await dormir(150);
  }
  fs.mkdirSync('respaldos', { recursive: true });
  const registro = `respaldos/crm-carga-${tabla}-${sello()}.json`;
  fs.writeFileSync(registro, JSON.stringify({ tabla, archivo: ruta, hechos, fallos }, null, 2));
  await dormir(1500);
  const despues = await crm.contar(tabla);
  console.log(`\nEnviados: ${hechos.length}. Fallaron: ${fallos.length}. Registros en ${tabla}: ${antes} antes, ${despues} ahora.`);
  for (const f of fallos.slice(0, 10)) console.log(`  ${f}`);
  if (despues - antes !== hechos.length) console.log('>>> La cuenta no cuadra con lo enviado: revisa la tabla en pantalla antes de seguir.');
  console.log(`Lista de lo cargado: ${registro}`);
  if (piloto) {
    const nuevos = await crm.registros(tabla, { tope: 300 });
    for (const h of hechos) {
      const reg = nuevos.find((x) => x.id === h.id);
      const pedido = tanda.find((x) => x.fila === h.fila).datos;
      const faltan = reg ? Object.keys(pedido).filter((k) => reg[k] == null || reg[k] === '' || (Array.isArray(reg[k]) && !reg[k].length)) : null;
      if (!reg) console.log(`  fila ${h.fila}: no la encuentro al releer (revisala en pantalla)`);
      else if (faltan.length) console.log(`  fila ${h.fila}: entro, pero SIN ${faltan.join(', ')}`);
      else console.log(`  fila ${h.fila}: entro completa`);
    }
    console.log('\nRevisa esos 3 en la pantalla del CRM. Si estan bien: mibot crm cargar ' + `${tabla} ${ruta} --enviar  (los 3 ya no se repiten)`);
  }
  return fallos.length ? 1 : 0;
}

// ---------------------------------------------------------------- exportar y duplicados
function legible(f, v) {
  if (v == null) return '';
  if ((f.type === 9 || f.type === 10) && f.select_options) {
    const uno = (x) => (f.select_options.find((o) => o.id === x) || { value: x }).value;
    return Array.isArray(v) ? v.map(uno).join(', ') : uno(v);
  }
  if (Array.isArray(v)) return v.map((x) => (typeof x === 'object' ? (x.name || x.value || x.id || JSON.stringify(x)) : x)).join(', ');
  if (typeof v === 'object') return v.name || v.value || JSON.stringify(v);
  return v;
}

async function exportar(argv) {
  const [tabla, salida] = sueltos(argv);
  if (!tabla) { console.log('Uso: mibot crm exportar <tabla> [archivo.csv]'); return 1; }
  const crm = new CRM();
  const lista = (await crm.campos(tabla)).map((x) => x.campo);
  const regs = await crm.registros(tabla);
  const ruta = salida || `${tabla}-${sello()}.csv`;
  escribirCsv(ruta, ['id', ...lista.map((f) => f.label || f.name)], regs.map((r) => [r.id, ...lista.map((f) => legible(f, r[f.name]))]));
  console.log(`${regs.length} registros de ${tabla} en ${ruta}. Tiene datos de tus clientes: no lo compartas ni lo subas a ningun sitio.`);
  return 0;
}

async function duplicados(argv) {
  const tabla = sueltos(argv)[0];
  if (!tabla) { console.log('Uso: mibot crm duplicados <tabla>'); return 1; }
  const crm = new CRM();
  const lista = (await crm.campos(tabla)).map((x) => x.campo);
  const tels = lista.filter((f) => f.type === 2 || f.name === 'phone_number').map((f) => f.name);
  const correos = lista.filter((f) => f.type === 11 || f.name === 'email').map((f) => f.name);
  const regs = await crm.registros(tabla);
  // Une registros que comparten telefono (ultimos 10 digitos) o correo.
  const padre = new Map(regs.map((r) => [r.id, r.id]));
  const raiz = (x) => { while (padre.get(x) !== x) x = padre.get(x); return x; };
  const dueno = new Map();
  for (const r of regs) {
    const claves = [...tels.map((k) => 't' + claveTel(r[k])).filter((k) => k.length > 1),
      ...correos.map((k) => 'e' + String(r[k] || '').trim().toLowerCase()).filter((k) => k.length > 1)];
    for (const k of claves) {
      if (dueno.has(k)) padre.set(raiz(r.id), raiz(dueno.get(k))); else dueno.set(k, r.id);
    }
  }
  const grupos = new Map();
  for (const r of regs) { const g = raiz(r.id); if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(r); }
  const dobles = [...grupos.values()].filter((g) => g.length > 1);
  if (!dobles.length) { console.log(`Sin duplicados por telefono o correo en ${tabla} (${regs.length} registros revisados).`); return 0; }
  const ruta = `duplicados-${tabla}-${sello()}.csv`;
  const filas = [];
  dobles.forEach((g, i) => g.forEach((r) => filas.push([i + 1, r.id, r.name || '', ...tels.map((k) => r[k] || ''), ...correos.map((k) => r[k] || ''), r.inserted_at || r.created_on || ''])));
  escribirCsv(ruta, ['grupo', 'id', 'nombre', ...tels, ...correos, 'creado'], filas);
  console.log(`${dobles.length} grupos de duplicados (${filas.length} registros de ${regs.length}). Lista completa en ${ruta}.`);
  console.log('Este comando no borra nada: se revisan en la pantalla del CRM y se borra o se une a mano.');
  return 0;
}

// ---------------------------------------------------------------- entrada
const AYUDA = `Recorrido del CRM (skill pancake-crm):
  mibot crm sesion --archivo .crm-llave [espacio]   guarda la clave del CRM sin que pase por el chat
  mibot crm revisar                                 tablas, registros y cuales se pueden cargar
  mibot crm campos <tabla>                          campos, su tipo, sus opciones y cuanto se usan
  mibot crm crear-campo <tabla> "<Etiqueta>" --tipo texto|parrafo|numero|dinero|telefono|correo|fecha|url|opcion|opciones [--opciones "A,B"]
  mibot crm cargar <tabla> <archivo.csv>            ensayo: ensena que entraria (no carga nada)
  mibot crm cargar <tabla> <archivo.csv> --piloto   carga 3 y los comprueba
  mibot crm cargar <tabla> <archivo.csv> --enviar   carga el resto
  mibot crm exportar <tabla> [archivo.csv]          baja la tabla a un archivo para Excel
  mibot crm duplicados <tabla>                      busca registros con el mismo telefono o correo (no borra)`;

async function crm(argv) {
  const sub = argv[0];
  const resto = argv.slice(1);
  switch (sub) {
    case 'sesion': return sesion(resto);
    case 'revisar': return revisar();
    case 'campos': return campos(resto);
    case 'crear-campo': return crearCampo(resto);
    case 'cargar': return cargar(resto);
    case 'exportar': return exportar(resto);
    case 'duplicados': return duplicados(resto);
    default: console.log(AYUDA); return sub ? 1 : 0;
  }
}

module.exports = { crm, leerCsv, convertir, emparejar, norm };
