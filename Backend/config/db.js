const sql = require('mssql');

const config = {
    server: 'ASUSTUF',
    database: 'TaskManagementDB',
    user: 'taskadmin',
    password: 'Task@1234',
    options: {
        trustServerCertificate: true,
        enableArithAbort: true,
    }
};

let pool;

const getPool = async () => {
    if (!pool) {
        pool = await sql.connect(config);
    }
    return pool;
};

module.exports = { sql, getPool };