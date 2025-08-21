const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const { randomUUID } = require('crypto');

const dataFile = path.join(__dirname, '..', 'gastos.json');
const categorias = ['Hogar', 'Antonia', 'Juanjo', 'Otro'];

function leerDatos() {
  try {
    const raw = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function guardarDatos(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function postGasto(req, res) {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    try {
      const gasto = JSON.parse(body);
      if (!gasto.usuario || !categorias.includes(gasto.categoria) ||
          typeof gasto.montoCOP !== 'number') {
        res.writeHead(400);
        return res.end('Datos inválidos');
      }
      gasto.id = randomUUID();
      gasto.descripcion = gasto.descripcion || '';
      gasto.fecha = gasto.fecha || new Date().toISOString().slice(0,10);
      const data = leerDatos();
      data.push(gasto);
      guardarDatos(data);
      res.writeHead(201, {'Content-Type': 'application/json'});
      res.end(JSON.stringify(gasto));
    } catch (e) {
      res.writeHead(400);
      res.end('JSON inválido');
    }
  });
}

function getGastos(req, res) {
  const q = url.parse(req.url, true).query;
  const { usuario, mes } = q;
  if (!usuario || !mes) {
    res.writeHead(400);
    return res.end('usuario y mes requeridos');
  }
  const data = leerDatos().filter(g => g.usuario === usuario && g.fecha.startsWith(mes));
  res.writeHead(200, {'Content-Type':'application/json'});
  res.end(JSON.stringify(data));
}

function getReporte(req, res) {
  const q = url.parse(req.url, true).query;
  const { mes } = q;
  if (!mes) {
    res.writeHead(400);
    return res.end('mes requerido');
  }
  const data = leerDatos().filter(g => g.fecha.startsWith(mes));
  res.writeHead(200, {'Content-Type':'application/json'});
  res.end(JSON.stringify(data));
}

function exportar(req, res) {
  const q = url.parse(req.url, true).query;
  const { mes } = q;
  if (!mes) {
    res.writeHead(400);
    return res.end('mes requerido');
  }
  const data = leerDatos().filter(g => g.fecha.startsWith(mes));
  let contenido = 'Usuario\tCategoria\tMontoCOP\tDescripcion\tFecha\n';
  data.forEach(g => {
    contenido += `${g.usuario}\t${g.categoria}\t${g.montoCOP}\t${g.descripcion}\t${g.fecha}\n`;
  });
  res.writeHead(200, {
    'Content-Type': 'application/vnd.ms-excel',
    'Content-Disposition': `attachment; filename="gastos-${mes}.xls"`
  });
  res.end(contenido);
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.startsWith('/gastos')) return postGasto(req, res);
  if (req.method === 'GET' && req.url.startsWith('/gastos')) return getGastos(req, res);
  if (req.method === 'GET' && req.url.startsWith('/reporte')) return getReporte(req, res);
  if (req.method === 'GET' && req.url.startsWith('/export')) return exportar(req, res);
  res.writeHead(404);
  res.end('No encontrado');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Servidor iniciado en puerto ${PORT}`));
