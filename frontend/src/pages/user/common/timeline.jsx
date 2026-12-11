import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../../../api.js';

export default function Timeline() {
    const [diaries, setDiaries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchQuery, setSearchQuery] = useState('');
    const [activeKeyword, setActiveKeyword] = useState('');
    const [filter, setFilter] = useState('all');
    // const [commentInputs, setCommentInputs] = useState({});

    const location = useLocation();

    useEffect(() => {
        let active = true;
        apiRequest('/api/posts/timeline')
            .then((posts) => {
                if (!active) return;
                setDiaries(posts.map((post) => ({
                    id: post.id,
                    author: post.mine ? 'mine' : 'other',
                    mine: post.mine,
                    userName: post.authorName,
                    date: new Date(post.createdAt).toLocaleDateString('ja-JP'),
                    title: post.title,
                    text: post.content,
                    searchKeywords: post.projectName || '',
                    likes: 0,
                    isLiked: false,
                    showComments: false,
                    comments: [],
                })));
            })
            .catch((loadError) => {
                if (active) setError(loadError.message || '日誌を読み込めませんでした。');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (location.hash) {
            const targetId = location.hash.replace('#', '');
            const element = document.getElementById(targetId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                element.classList.add('border-primary', 'shadow-sm');
                setTimeout(() => {
                    element.classList.remove('border-primary', 'shadow-sm');
                }, 2000);
            }
        }
    }, [location, diaries.length]);

    const handleSearch = () => {
        setActiveKeyword(searchQuery.trim().toLowerCase());
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    // const handleToggleLike = (id) => {
    //     setDiaries((prevDiaries) =>
    //         prevDiaries.map((diary) => {
    //             if (diary.id === id) {
    //                 const isLiked = !diary.isLiked;
    //                 return {
    //                     ...diary,
    //                     isLiked,
    //                     likes: isLiked ? diary.likes + 1 : diary.likes - 1,
    //                 };
    //             }
    //             return diary;
    //         })
    //     );
    // };

    // const handleToggleComments = (id) => {
    //     setDiaries((prevDiaries) =>
    //         prevDiaries.map((diary) => {
    //             if (diary.id === id) {
    //                 return { ...diary, showComments: !diary.showComments };
    //             }
    //             return diary;
    //         })
    //     );
    // };

    // const handleCommentInputChange = (id, value) => {
    //     setCommentInputs((prev) => ({ ...prev, [id]: value }));
    // };

    // const handleAddComment = (id) => {
    //     const text = commentInputs[id]?.trim();
    //     if (!text) return;

    //     const newComment = {
    //         id: Date.now(),
    //         userName: '自分（ログインユーザー）',
    //         text: text,
    //         date: '2026年10月28日',
    //     };

    //     setDiaries((prevDiaries) =>
    //         prevDiaries.map((diary) => {
    //             if (diary.id === id) {
    //                 return {
    //                     ...diary,
    //                     comments: [...diary.comments, newComment],
    //                 };
    //             }
    //             return diary;
    //         })
    //     );

    //     setCommentInputs((prev) => ({ ...prev, [id]: '' }));
    // };

    const filteredDiaries = diaries.filter((diary) => {
        const contentText = `${diary.title} ${diary.text} ${diary.userName} ${diary.searchKeywords}`.toLowerCase();
        const matchesKeyword = activeKeyword === '' || contentText.includes(activeKeyword);
        const matchesFilter = filter === 'all' || diary.author === filter;

        return matchesKeyword && matchesFilter;
    });

    return (
        <main className="main-content flex-grow-1 page-content">
            <div className="top-header">
                <h1 className="page-title">タイムライン</h1>
            </div>

            <section className="content-card p-3 mb-4">
                <div className="row g-2 mb-3">
                    <div className="col-12 col-md-8">
                        <input
                            type="search"
                            className="form-control"
                            placeholder="⌕ キーワードを検索"
                            aria-label="日誌を検索"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                    <div className="col-12 col-md-4">
                        <button
                            type="button"
                            className="btn btn-primary w-100"
                            onClick={handleSearch}
                        >
                            検索
                        </button>
                    </div>
                </div>

                <div className="d-flex gap-2 flex-wrap">
                    <button
                        type="button"
                        className={`filter-button ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        全て
                    </button>
                    <button
                        type="button"
                        className={`filter-button ${filter === 'mine' ? 'active' : ''}`}
                        onClick={() => setFilter('mine')}
                    >
                        自分
                    </button>
                </div>
            </section>

            <section>
                {loading && <p className="text-center text-secondary py-4" role="status">読み込み中...</p>}
                {error && <p className="alert alert-danger" role="alert">{error}</p>}
                {!loading && !error && filteredDiaries.map((diary) => (
                    <article
                        key={diary.id}
                        id={`post-${diary.id}`}
                        className="content-card diary-card mb-3 p-3 transition-all"
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div className="avatar">👤</div>
                            <div>
                                <div className="user-name">{diary.userName}</div>
                                <div className="post-date text-muted small">{diary.date}</div>
                            </div>
                        </div>

                        <h2 className="diary-title h5 mt-3">{diary.title}</h2>
                        <p className="diary-text mb-0">{diary.text}</p>

                        {/* いいね・コメント機能（一時非表示） */}
                        {/* <div className="post-actions d-flex gap-3 mt-3 pt-2 border-top">
                            <button
                                type="button"
                                className={`action-button btn btn-link text-decoration-none p-0 ${diary.isLiked ? 'text-danger fw-bold' : 'text-secondary'}`}
                                onClick={() => handleToggleLike(diary.id)}
                            >
                                {diary.isLiked ? '♥' : '♡'} いいね {diary.likes > 0 && `(${diary.likes})`}
                            </button>

                            <button
                                type="button"
                                className="action-button btn btn-link text-decoration-none text-secondary p-0"
                                onClick={() => handleToggleComments(diary.id)}
                            >
                                💬 コメント {diary.comments.length > 0 && `(${diary.comments.length})`}
                            </button>
                            {diary.mine && (
                                <Link
                                    to={`/diary-edit?id=${encodeURIComponent(diary.id)}&from=timeline`}
                                    className="action-button btn btn-link text-decoration-none p-0"
                                >
                                    編集
                                </Link>
                            )}
                        </div>

                        {diary.showComments && (
                            <div className="mt-3 pt-3 border-top bg-light p-3 rounded">
                                {diary.comments.length > 0 ? (
                                    <div className="mb-3">
                                        {diary.comments.map((comment) => (
                                            <div key={comment.id} className="mb-2 pb-2 border-bottom">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <span className="fw-bold small">{comment.userName}</span>
                                                    <span className="text-muted extra-small" style={{ fontSize: '11px' }}>
                                                        {comment.date}
                                                    </span>
                                                </div>
                                                <p className="mb-0 small text-secondary mt-1">{comment.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-muted small mb-3">まだコメントはありません。</p>
                                )}

                                <div className="d-flex gap-2">
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        placeholder="コメントを入力..."
                                        value={commentInputs[diary.id] || ''}
                                        onChange={(e) => handleCommentInputChange(diary.id, e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleAddComment(diary.id);
                                        }}
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-sm flex-shrink-0"
                                        onClick={() => handleAddComment(diary.id)}
                                    >
                                        送信
                                    </button>
                                </div>
                            </div>
                        )} */}
                    </article>
                ))}
            </section>

            {!loading && !error && filteredDiaries.length === 0 && (
                <p className="text-center text-secondary py-4">
                    該当する日誌がありません。
                </p>
            )}
        </main>
    );
}
