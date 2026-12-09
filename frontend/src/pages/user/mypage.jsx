import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DiaryEditModal from "../../components/DiaryEditModal";
import { apiRequest } from '../../api';

const INITIAL_BOOKMARKS = [
    {
        id: 1,
        title: '研究概要',
        group: 'グループA',
        members: 3,
        category: '研究システム',
    },
    {
        id: 2,
        title: 'アプリ制作',
        group: 'グループB',
        members: 4,
        category: '生活・便利ツール',
    },
];

export default function MyPage({ user }) {
    const isAdmin = user?.role === 'admin';

    const [activeTab, setActiveTab] = useState(() => isAdmin ? 'bookmarks' : 'posts');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [bookmarks, setBookmarks] = useState(INITIAL_BOOKMARKS);
    const [posts, setPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(true);
    const [postsError, setPostsError] = useState('');

    const loadPosts = useCallback(async () => {
        setPostsLoading(true);
        setPostsError('');
        try {
            setPosts(await apiRequest('/api/posts/mine'));
        } catch (error) {
            setPostsError(error.message || '日誌を読み込めませんでした。');
        } finally {
            setPostsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAdmin) return undefined;
        let active = true;
        apiRequest('/api/posts/mine')
            .then((items) => {
                if (active) setPosts(items);
            })
            .catch((error) => {
                if (active) setPostsError(error.message || '日誌を読み込めませんでした。');
            })
            .finally(() => {
                if (active) setPostsLoading(false);
            });
        return () => {
            active = false;
        };
    }, [isAdmin]);

    const handleRemoveBookmark = (id) => {
        setBookmarks((prev) => prev.filter((item) => item.id !== id));
    };

    return (
        <main className="main-content">
            <div className="top-header">
                <h1 className="page-title">マイページ</h1>
            </div>

            {/* プロフィールカード */}
            <section className="content-card">
                <div className="d-flex flex-wrap align-items-center gap-3">
                    <div className="profile-icon">
                        {user?.profileImage ? (
                            <img
                                src={user.profileImage}
                                alt=""
                                className="w-100 h-100 rounded-circle object-fit-cover"
                            />
                        ) : '👤'}
                    </div>

                    <div className="flex-grow-1">
                        <h2 className="profile-name mb-1">
                            {user?.name || '山田太郎'}
                            {isAdmin && (
                                <span className="badge bg-secondary ms-2 fs-6 align-middle">
                                    管理者
                                </span>
                            )}
                        </h2>
                        <p className="profile-info mb-0">
                            {isAdmin ? (
                                <>権限：管理者アカウント</>
                            ) : (
                                <>
                                    ユーザーID：{user?.username || '未設定'}<br />
                                    メールアドレス：{user?.email || '未設定'}
                                </>
                            )}
                        </p>
                        {!isAdmin && user?.introduction && (
                            <p className="profile-info mt-2 mb-0">{user.introduction}</p>
                        )}
                    </div>

                    <Link to="/profile-edit" className="btn btn-outline-primary btn-sm profile-edit">
                        プロフィール編集
                    </Link>
                </div>
            </section>

            {/* 一覧カード */}
            <section className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                    <div className="d-flex flex-wrap">
                        {!isAdmin && (
                            <button
                                type="button"
                                className={`tab-button ${activeTab === 'posts' ? 'active' : ''}`}
                                onClick={() => setActiveTab('posts')}
                            >
                                投稿一覧
                            </button>
                        )}

                        <button
                            type="button"
                            className={`tab-button ${activeTab === 'bookmarks' ? 'active' : ''}`}
                            onClick={() => setActiveTab('bookmarks')}
                        >
                            ブックマーク一覧
                        </button>
                    </div>

                    {!isAdmin && activeTab === 'posts' && (
                        <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setIsModalOpen(true)}
                        >
                            ＋ 投稿する
                        </button>
                    )}
                </div>

                {/* ================= 投稿一覧（一般ユーザーのみ） ================= */}
                {!isAdmin && activeTab === 'posts' && (
                    postsLoading ? (
                        <p className="text-secondary text-center py-4 mb-0" role="status">日誌を読み込み中...</p>
                    ) : postsError ? (
                        <p className="alert alert-danger mb-0" role="alert">{postsError}</p>
                    ) : posts.length > 0 ? (
                        <div className="row g-3">
                            {posts.map((post) => (
                                <div className="col-12 col-sm-6" key={post.id}>
                                    <article className="border rounded-3 p-3 h-100">
                                        <div className="text-secondary small mb-1">{post.projectName}</div>
                                        <h3 className="post-title">{post.title || '無題の日誌'}</h3>
                                        <p className="post-description mb-2">{post.content}</p>
                                        <div className="d-flex justify-content-between align-items-center gap-2">
                                            <span className={`badge ${post.status === 'published' ? 'text-bg-primary' : 'text-bg-secondary'}`}>
                                                {post.status === 'published' ? '公開中' : '下書き'}
                                            </span>
                                            <time className="small text-secondary" dateTime={post.createdAt}>
                                                {new Date(post.createdAt).toLocaleDateString('ja-JP')}
                                            </time>
                                        </div>
                                    </article>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-secondary text-center py-4 mb-0">
                            投稿した日誌はありません。
                        </p>
                    )
                )}

                {/* ================= ブックマーク一覧（卒業研究一覧から移植したカードデザイン） ================= */}
                {activeTab === 'bookmarks' && (
                    bookmarks.length > 0 ? (
                        <div className="research-grid">
                            {bookmarks.map((item) => (
                                <article key={item.id} className="research-card">
                                    <div className="research-image">写真</div>
                                    <div className="research-body">
                                        <div className="group-name">{item.group}</div>
                                        <h3 className="research-title">{item.title}</h3>
                                        <div className="research-info">
                                            <span>メンバー {item.members}人</span>
                                        </div>
                                        <div className="card-actions">
                                            <span className="badge text-bg-light">{item.category}</span>
                                            <div className="d-flex gap-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => handleRemoveBookmark(item.id)}
                                                >
                                                    解除
                                                </button>
                                                <Link
                                                    to={isAdmin ? '/admin-research-detail?from=mypage' : '/research-detail?from=mypage'}
                                                    className="btn btn-primary btn-sm"
                                                >
                                                    詳細
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="text-secondary text-center py-4 mb-0">
                            ブックマークした卒業研究はありません。
                        </p>
                    )
                )}
            </section>

            {/* モーダル表示（一般ユーザー用） */}
            {!isAdmin && (
                <DiaryEditModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onCreated={loadPosts}
                    from="mypage"
                />
            )}
        </main>
    );
}