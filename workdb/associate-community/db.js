const mysql = require('mysql2/promise');
const dbConfig = {
    host: 'localhost', 
    user: 'root',      
    password: 'rootroot',
    database: 'associate_db'
};

let pool;

function handleDisconnect() {
    console.log('MySQL연결 풀 생성중');

    pool = mysql.createPool(dbConfig); 

    // 에러 핸들링
    pool.on('error', (err) => {
        console.error('MySQL Pool Error:', err);
        if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNREFUSED' || err.fatal) {
            // 연결이 끊기거나 연결이 거부되면 재연결 시도
            console.log('MySQL의 연결이 끊기거나 거부되었습니다. 5초 후에 다시 시도합니다.');
            setTimeout(handleDisconnect, 5000);
        } else {
            throw err;
        }
    });

    console.log('MySQL 연결 풀이 성공적으로 만들어졌습니다.');
}

handleDisconnect();

module.exports = pool;