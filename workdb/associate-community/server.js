const express = require('express');
const db = require('./db');
const app = express();
const port = 3000;

app.use(express.json());




// --- 게시글 목록 조회 API ---
app.get('/api/posts', async (req, res) => {
    try {
        // DB 통신 (TCP 포트 3306)
        const [rows] = await db.query('SELECT id, title, author, created_at FROM posts ORDER BY created_at ASC');

        // HTTP 응답 (TCP 포트 3000)
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ success: false, message: '서버 오류가 발생했습니다.' }); // HTTP 500
    }
});
// URL 경로에 있는 id 값을 req.params.id로 받음
app.get('/api/posts/:id', async (req, res) => {
    const postId = req.params.id; // 클라이언트가 요청한 게시글 ID
    try {
        // DB 조건문 사용
        const [rows] = await db.query('SELECT * FROM posts WHERE id = ?', [postId]);

        if (rows.length > 0) {
            res.status(200).json({ success: true, data: rows[0] });
        } else {
            // 게시글이 없다면 HTTP 404 Not Found 응답
            res.status(404).json({ success: false, message: '게시글을 찾을 수 없습니다.' });
        }
    } catch (error) {
        console.error('Error fetching post detail:', error);
        res.status(500).json({ success: false, message: '서버 오류가 발생했습니다.' });
    }
});

// 새 게시글 작성 API
app.post('/api/posts', async (req, res) => {
    // req.body를 통해서 클라이언트가 보낸 JSON 데이터(title, content, author)를 받아온다.
    const { title, content, author } = req.body; 

    if (!title || !content || !author) {
        return res.status(400).json({ success: false, message: '제목, 내용, 작성자는 필수 입력 항목입니다.' });
    }

    try {
        // SQL INSERT 쿼리 실행
        const [result] = await db.query(
            'INSERT INTO posts (title, content, author) VALUES (?, ?, ?)',
            [title, content, author]
        );

        // 서버 > 클라이언트 응답 전송
        res.status(201).json({ 
            success: true, 
            message: '게시글이 성공적으로 등록되었습니다.',
            newId: result.insertId
        }); 
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({ success: false, message: '게시글 등록 중 서버 오류가 발생했습니다.' });
    }
});

app.use(express.static('public'));
// 서버 시작 (TCP 포트 3000)
app.listen(port, () => {
    console.log(`Server running at http://192.168.219.104:3000`);
});