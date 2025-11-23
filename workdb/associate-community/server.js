const express = require('express');
const db = require('./db');
const app = express();
const port = 3000;

app.use(express.json());

// 라우터 정의
// 게시글 목록 조회 및 페이지네이션
app.get('/api/posts', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    try {
        // 전체 게시글 수 조회
        const [countRows] = await db.query('SELECT COUNT(*) AS totalCount FROM posts');
        const totalCount = countRows[0].totalCount;
        
        // 현재 페이지에 해당하는 게시글만 조회
        const [postRows] = await db.query(
            'SELECT id, title, author, created_at FROM posts ORDER BY id ASC LIMIT ? OFFSET ?',
            [limit, offset]
        );

        res.status(200).json({ 
            success: true, 
            data: postRows,
            pagination: {
                totalCount: totalCount,
                currentPage: page,
                limit: limit,
                totalPages: Math.ceil(totalCount / limit) 
            }
        });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ success: false, message: '서버 오류가 발생했습니다.' });
    }
});

// 특정 ID의 게시글 상세 조회
app.get('/api/posts/:id', async (req, res) => {
    const postId = req.params.id; 
    try {
        // DB에서 해당 ID의 게시글 조회
        const [rows] = await db.query('SELECT * FROM posts WHERE id = ?', [postId]);

        if (rows.length > 0) {
            res.status(200).json({ success: true, data: rows[0] });
        } else {
            res.status(404).json({ success: false, message: '게시글을 찾을 수 없습니다.' });
        }
    } catch (error) {
        console.error('Error fetching post detail:', error);
        res.status(500).json({ success: false, message: '서버 오류가 발생했습니다.' });
    }
});

app.post('/api/posts', async (req, res) => {
    const { title, content, author } = req.body; 

    if (!title || !content || !author) {
        return res.status(400).json({ success: false, message: '제목, 내용, 작성자는 필수 입력 항목입니다.' }); 
    }

    try {
        // 서버 > DB SQL INSERT 쿼리 실행
        const [result] = await db.query(
            'INSERT INTO posts (title, content, author) VALUES (?, ?, ?)',
            [title, content, author]
        );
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

// 게시글 수정
app.put('/api/posts/:id', async (req, res) => {
    const postId = req.params.id;
    const { title, content, author } = req.body; 

    if (!title || !content || !author) {
        return res.status(400).json({ success: false, message: '제목, 내용, 작성자는 필수 항목입니다.' });
    }

    try {
        // 서버 > DB SQL UPDATE 쿼리 실행
        const [result] = await db.query(
            'UPDATE posts SET title = ?, content = ?, author = ? WHERE id = ?',
            [title, content, author, postId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: '수정할 게시글을 찾을 수 없습니다.' });
        }
        
        res.status(200).json({ success: true, message: '게시글이 성공적으로 수정되었습니다.' }); 
    } catch (error) {
        console.error('Error updating post:', error);
        res.status(500).json({ success: false, message: '게시글 수정 중 서버 오류가 발생했습니다.' });
    }
});

// 게시글 삭제
app.delete('/api/posts/:id', async (req, res) => {
    const postId = req.params.id;

    try {
        // 서버 > DBSQL DELETE 쿼리 실행
        const [result] = await db.query('DELETE FROM posts WHERE id = ?', [postId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: '삭제할 게시글을 찾을 수 없습니다.' });
        }
        
        res.status(204).end(); 
    } catch (error) {
        console.error('Error deleting post:', error);
        res.status(500).json({ success: false, message: '게시글 삭제 중 서버 오류가 발생했습니다.' });
    }
});


app.use(express.static('public')); 

app.listen(port, '0.0.0.0', () => {
    console.log(`서버가 실행 중이며, 다음 포트를 통해 접근할 수 있습니다 ${port}`);
});