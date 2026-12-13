// Cliente del CRM de Pancake (el nuevo, crm.pancake.vn). Lo usa "mibot crm".
// La clave del CRM vive en .crm-sesion (la guarda "mibot crm sesion") y nunca pasa por el chat.
'use strict';
const fs = require('fs');

const SESION_CRM = '.crm-sesion';
const BASE = 'https://crm.pancake.vn/api';
// La API solo deja ESCRIBIR registros en estas tres tablas; las demas solo se leen.
const ESCRIBIBLES = ['lead', 'contact', 'account'];
const PALETA = ['#D0D5DD', '#84ADFF', '#004EEB', '#A65639', '#BE185D', '#344054',
  '#12B76A', '#F79009', '#7A5AF8', '#06AED4', '#EF4444', '#0E9384'];

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function pedir(url, metodo = 'GET', cuerpo) {
  let res;
  try {
    res = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(30000),
    });
  } catch (e) {
    throw new Error(`No pude llegar al CRM (${e.message}). Revisa la conexion a internet.`);
  }
  const texto = await res.text();
  let j = {};
  try { j = texto ? JSON.parse(texto) : {}; } catch (e) { j = { crudo: texto.slice(0, 300) }; }
  if (res.status === 403 || (j && j.error_code === 105)) {
    throw new Error('El CRM rechazo la clave (esta apagada o se borro). Crea otra y repite "mibot crm sesion".');
  }
  if (!res.ok) {
    throw new Error(`El CRM respondio ${res.status} en ${metodo} ${url.split('?')[0]}: ${JSON.stringify(j).slice(0, 300)}`);
  }
  return j;
}

class CRM {
  constructor() {
    if (!fs.existsSync(SESION_CRM)) {
      throw new Error('Falta conectar el CRM: "mibot crm sesion --archivo .crm-llave" (skill pancake-crm, references/01-conectar.md).');
    }
    const d = JSON.parse(fs.readFileSync(SESION_CRM, 'utf8'));
    this.key = d.api_key;
    this.ws = String(d.workspace || '');
    if (!this.key || !this.ws) throw new Error('La sesion del CRM esta incompleta. Repite "mibot crm sesion".');
    this.base = `${BASE}/workspaces/${this.ws}`;
  }

  url(ruta, params = {}) {
    const q = new URLSearchParams({ ...params, api_key: this.key });
    return `${this.base}/${ruta}?${q}`;
  }

  async tablas() {
    const j = await pedir(this.url('tables'));
    return j.data || [];
  }

  async tabla(nombre) {
    const todas = await this.tablas();
    const t = todas.find((x) => x.name === nombre);
    if (!t) throw new Error(`La tabla "${nombre}" no existe. Hay: ${todas.map((x) => x.name).join(', ')}`);
    return t;
  }

  // [{campo, seccion}] de los campos vivos, en el orden de la pantalla.
  async campos(nombre, t) {
    t = t || await this.tabla(nombre);
    const out = [];
    for (const s of t.sections || []) {
      for (const f of s.fields || []) if (!f.is_removed) out.push({ campo: f, seccion: s.name });
    }
    return out;
  }

  async contar(tabla) {
    const j = await pedir(this.url(`${tabla}/records`, { page_size: 1 }));
    const d = j.data;
    // Una tabla que la API no lee responde 200 con data vacia (sin total): se distingue asi.
    if (!d || Array.isArray(d) || typeof d.total_entries !== 'number') return null;
    return d.total_entries;
  }

  async registros(tabla, { tope = Infinity, filtro } = {}) {
    const salida = [];
    let cursor = null;
    for (;;) {
      const p = { page_size: 100 };
      if (cursor) p.cursor = cursor;
      if (filtro) p.filter = JSON.stringify(filtro);
      const d = (await pedir(this.url(`${tabla}/records`, p))).data || {};
      const filas = d.entries || [];
      salida.push(...filas);
      cursor = d.cursor;
      if (!cursor || !filas.length || salida.length >= (d.total_entries || 0) || salida.length >= tope) return salida;
      await dormir(100);
    }
  }

  async guardar(tabla, datos) {
    if (!ESCRIBIBLES.includes(tabla)) throw new Error(`El CRM solo deja cargar registros en ${ESCRIBIBLES.join(', ')}.`);
    return pedir(this.url(`${tabla}/records`), 'POST', datos);
  }

  // Crea campos y devuelve {creados, faltantes} RELEYENDO el esquema: el CRM responde 200
  // tambien cuando no crea nada, asi que el codigo de respuesta no prueba nada.
  async crearCampos(tabla, specs) {
    const t = await this.tabla(tabla);
    const vivos = (await this.campos(tabla, t)).map((x) => x.campo.name);
    const nuevos = specs.filter((s) => !vivos.includes(s.name));
    if (!nuevos.length) return { creados: [], faltantes: [], yaEstaban: specs.map((s) => s.name) };
    const seccion = (t.sections && t.sections[0] && t.sections[0].name) || `${tabla}_information`;
    const cambios = nuevos.map((s) => ({
      label: s.label, name: s.name, create_name: s.name, type: s.type, isNew: true,
      section_id: seccion, table_id: tabla,
      multi_select_type: [9, 10].includes(s.type) ? 1 : null,
      select_options: s.select_options || null,
      can_remove: true, show_time: true, is_unique: false, association_multi: false,
      setting: { is_one_way_link: true, layout_column: 'right' },
    }));
    // Los campos van en field_changes: dentro de section_changes el CRM dice success y no crea nada.
    await pedir(this.url(`${tabla}/customize`), 'POST',
      { changes: { field_sort_keys: [...vivos, ...cambios.map((c) => c.name)], field_changes: cambios } });
    const ahora = (await this.campos(tabla)).map((x) => x.campo.name);
    return {
      creados: cambios.filter((c) => ahora.includes(c.name)).map((c) => c.name),
      faltantes: cambios.filter((c) => !ahora.includes(c.name)).map((c) => c.name),
      yaEstaban: specs.filter((s) => vivos.includes(s.name)).map((s) => s.name),
    };
  }
}

// Opciones de un campo de seleccion con id = texto, para poder cargar el texto tal cual.
function opciones(valores) {
  return valores.map((v, i) => ({ id: v, value: v, color: PALETA[i % PALETA.length], txtColor: '#1D2939' }));
}

module.exports = { CRM, pedir, opciones, dormir, SESION_CRM, BASE, ESCRIBIBLES };
