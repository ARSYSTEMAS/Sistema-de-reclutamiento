const mssql = require("../config");

function all(tabla) {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
  SELECT * FROM ${tabla}`);
    return rta;
  };
  return getData();
}

function insert({ table, data }) {

  const getData = async () => {
    const keys = Object.keys(data);
    const values = Object.values(data);

    const column = keys.map((key) => `\'${key}\'`).join(",");

    const columns = column.replace(/'/g, "");

    const placeholders = values.map((value) => `\'${value}\'`).join(",");

    const query = `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`;

    const pool = await mssql;
    const rta = await pool.request().query(query, { replacements: values });

    return rta;
  };
  return getData();
}


function unique(table, params) {

  const getData = async () => {
    if (Object.keys(params).length === 0) {
      throw new Error(
        "No se proporcionaron parámetros para la cláusula WHERE."
      );
    }

    let sqlQuery = `SELECT * FROM ${table} WHERE `;
    let where = [];
    let values = [];

    for (let key in params) {
      sqlQuery += `${key} = @${key} AND `;
      where.push(key);
      values.push(params[key]);
    }
    // Remueve el último 'AND'
    sqlQuery = sqlQuery.slice(0, -4);

    try {
      const pool = await mssql;
      const request = pool.request();

      where.forEach((key, index) => {
        request.input(key, values[index]);
      });

      const rta = await request.query(sqlQuery);
      return rta;
    } catch (error) {
      return error;
    }
  };

  return getData();
}

function update({ table, obj }) {
  const { data, params } = obj;
  
  if (Object.keys(params).length === 0) {
    throw new Error("No se proporcionaron parámetros para la cláusula WHERE.");
  }

  const getData = async () => {
    let sqlQuery = `UPDATE ${table} SET `;
    let values = [];

    for (let key in data) {
      sqlQuery += `${key} = @${key}, `;
      values.push({ name: key, value: data[key] });
    }

    // Remueve la última coma
    sqlQuery = sqlQuery.slice(0, -2);

    sqlQuery += " WHERE ";

    for (let key in params) {
      sqlQuery += `${key} = @${key} AND `;
      values.push({ name: key, value: params[key] });
    }

    // Remueve el último AND
    sqlQuery = sqlQuery.slice(0, -5);

    try {
      const pool = await mssql;
      const request = pool.request();

      values.forEach((param) => {
        request.input(param.name, param.value);
      });

      const rta = await request.query(sqlQuery);
      return rta;
    } catch (error) {
      throw new Error(
        `Error al ejecutar la consulta(update): ${error.message}`
      );
    }
  };

  return getData();
}

function del(table, params) {
  const getData = async () => {
    if (Object.keys(params).length === 0) {
      throw new Error(
        "No se proporcionaron parámetros para la cláusula WHERE."
      );
    }

    let sqlQuery = `DELETE FROM ${table} WHERE `;
    let where = [];
    let values = [];

    for (let key in params) {
      sqlQuery += `${key} = @${key} AND `;
      where.push(key);
      values.push(params[key]);
    }
    // Remueve el último 'AND'
    sqlQuery = sqlQuery.slice(0, -4);

    try {
      const pool = await mssql;
      const request = pool.request();

      where.forEach((key, index) => {
        request.input(key, values[index]);
      });

      const rta = await request.query(sqlQuery);
      return rta;
    } catch (error) {
      return error;
    }
  };

  return getData();
}

function uniquePagination(params) {
  const nroPage = params.nroPage;

  const elementForPage = params.nroElementForPage;

  const table = params.table;

  const order = params.order;

  const sort = params.sort;

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(
        `EXECUTE getDataPaginado ${nroPage},${elementForPage},${table},${order},'${sort}'`
      );
    return rta;
  };
  return getData();
}

function allPagination(params) {
  const elementForPage = params.nroElementForPage;

  const table = params.table;

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(`EXECUTE getNroPage ${elementForPage},${table}`);
    return rta;
  };
  return getData();
}

module.exports = {
  all,
  insert,
  update,
  unique,
  del,
  uniquePagination,
  allPagination
};
